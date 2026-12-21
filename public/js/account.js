(function () {
  "use strict";

  const SESSION_STORAGE_KEY = "needle-current-session";
  const ACCOUNTS_STORAGE_KEY = "needle-current-demo-accounts";
  const PBKDF2_ITERATIONS = 120000;

  const DEMO_ACCOUNT = {
    name: "Needle Guest",
    email: "demo@needleandcurrent.example",
    password: "NeedleDemo2026!"
  };

  const accountForms = document.querySelector("#account-forms");
  const sessionPanel = document.querySelector("#account-session");
  const statusMessage = document.querySelector("#account-status");
  const signInForm = document.querySelector("#sign-in-form");
  const registerForm = document.querySelector("#register-form");

  if (
    !accountForms ||
    !sessionPanel ||
    !statusMessage ||
    !signInForm ||
    !registerForm
  ) {
    return;
  }

  function showStatus(message, isError) {
    statusMessage.textContent = message;
    statusMessage.hidden = false;
    statusMessage.classList.toggle("is-error", Boolean(isError));
  }

  function readSession() {
    try {
      const savedSession = localStorage.getItem(SESSION_STORAGE_KEY);

      if (!savedSession) {
        return null;
      }

      const session = JSON.parse(savedSession);

      if (
        !session ||
        typeof session.name !== "string" ||
        typeof session.email !== "string"
      ) {
        return null;
      }

      const name = session.name.trim();
      const email = session.email.trim();

      if (!name || !email) {
        return null;
      }

      return { name: name, email: email };
    } catch (error) {
      return null;
    }
  }

  function readStoredAccounts() {
    try {
      const savedAccounts = localStorage.getItem(ACCOUNTS_STORAGE_KEY);

      if (!savedAccounts) {
        return [];
      }

      const accounts = JSON.parse(savedAccounts);

      if (!Array.isArray(accounts)) {
        return [];
      }

      return accounts.filter(function (account) {
        return account &&
          typeof account.name === "string" &&
          typeof account.email === "string" &&
          typeof account.salt === "string" &&
          typeof account.passwordHash === "string" &&
          account.iterations === PBKDF2_ITERATIONS;
      });
    } catch (error) {
      return null;
    }
  }

  function updateAccountView() {
    const session = readSession();

    accountForms.hidden = Boolean(session);
    sessionPanel.hidden = !session;

    if (session) {
      document.querySelector("#account-session-name").textContent = session.name;
      document.querySelector("#account-session-email").textContent = session.email;
    }
  }

  function setFormBusy(form, isBusy) {
    const submitButton = form.querySelector('button[type="submit"]');

    if (submitButton) {
      submitButton.disabled = isBusy;
    }
  }

  function hasPasswordHashingSupport() {
    return Boolean(
      window.crypto &&
      window.crypto.subtle &&
      window.crypto.getRandomValues &&
      window.TextEncoder
    );
  }

  function createSalt() {
    const saltBytes = window.crypto.getRandomValues(new Uint8Array(16));

    return Array.from(saltBytes).map(function (byte) {
      return byte.toString(16).padStart(2, "0");
    }).join("");
  }

  function hexToBytes(hexValue) {
    const pairs = hexValue.match(/.{2}/g);

    if (!pairs) {
      throw new Error("Invalid password salt.");
    }

    return new Uint8Array(pairs.map(function (pair) {
      return parseInt(pair, 16);
    }));
  }

  async function derivePasswordHash(password, saltHex) {
    const passwordKey = await window.crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(password),
      "PBKDF2",
      false,
      ["deriveBits"]
    );

    const hashBits = await window.crypto.subtle.deriveBits(
      {
        name: "PBKDF2",
        salt: hexToBytes(saltHex),
        iterations: PBKDF2_ITERATIONS,
        hash: "SHA-256"
      },
      passwordKey,
      256
    );

    return Array.from(new Uint8Array(hashBits)).map(function (byte) {
      return byte.toString(16).padStart(2, "0");
    }).join("");
  }

  function saveSession(account) {
    const session = {
      name: account.name,
      email: account.email,
      signedInAt: new Date().toISOString()
    };

    try {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
      window.dispatchEvent(new CustomEvent("needle:auth-updated"));
      updateAccountView();
      return true;
    } catch (error) {
      return false;
    }
  }

  function completeSignIn(account) {
    if (!saveSession(account)) {
      showStatus(
        "Browser storage is unavailable. This demo cannot keep a session in this browser.",
        true
      );
      return;
    }

    showStatus(
      "You are signed in as " + account.name + ". This is a local demonstration session only.",
      false
    );

    const returnDestination = new URLSearchParams(window.location.search).get("return");

    // Only allow the planned checkout page as an automatic return destination.
    if (returnDestination === "checkout.html") {
      window.location.assign("checkout.html");
    }
  }

  signInForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    if (!signInForm.reportValidity()) {
      return;
    }

    const email = signInForm.querySelector("#sign-in-email").value.trim().toLowerCase();
    const password = signInForm.querySelector("#sign-in-password").value;

    setFormBusy(signInForm, true);

    try {
      if (
        email === DEMO_ACCOUNT.email &&
        password === DEMO_ACCOUNT.password
      ) {
        completeSignIn(DEMO_ACCOUNT);
        signInForm.reset();
        return;
      }

      const accounts = readStoredAccounts();

      if (accounts === null) {
        showStatus("Browser storage is unavailable. Registered demo accounts cannot be read.", true);
        return;
      }

      const account = accounts.find(function (entry) {
        return entry.email.toLowerCase() === email;
      });

      if (!account) {
        showStatus("Email or password is incorrect. Check the details and try again.", true);
        return;
      }

      const submittedHash = await derivePasswordHash(password, account.salt);

      if (submittedHash !== account.passwordHash) {
        showStatus("Email or password is incorrect. Check the details and try again.", true);
        return;
      }

      completeSignIn(account);
      signInForm.reset();
    } catch (error) {
      showStatus("The demo sign-in could not be completed in this browser.", true);
    } finally {
      setFormBusy(signInForm, false);
    }
  });

  registerForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    if (!registerForm.reportValidity()) {
      return;
    }

    const name = registerForm.querySelector("#register-name").value.trim();
    const email = registerForm.querySelector("#register-email").value.trim().toLowerCase();
    const password = registerForm.querySelector("#register-password").value;
    const confirmPassword = registerForm.querySelector("#register-confirm-password").value;

    if (name.length < 2) {
      showStatus("Please enter a name with at least two characters.", true);
      return;
    }

    if (password !== confirmPassword) {
      showStatus("The passwords do not match. Please check them and try again.", true);
      return;
    }

    if (!hasPasswordHashingSupport()) {
      showStatus(
        "This browser does not provide the required password-hashing feature. Use the seeded demo account instead.",
        true
      );
      return;
    }

    const accounts = readStoredAccounts();

    if (accounts === null) {
      showStatus("Browser storage is unavailable. A demo account cannot be registered.", true);
      return;
    }

    const emailAlreadyUsed = email === DEMO_ACCOUNT.email ||
      accounts.some(function (account) {
        return account.email.toLowerCase() === email;
      });

    if (emailAlreadyUsed) {
      showStatus("An account with this email already exists. Please sign in instead.", true);
      return;
    }

    setFormBusy(registerForm, true);

    try {
      const salt = createSalt();
      const passwordHash = await derivePasswordHash(password, salt);

      const newAccount = {
        name: name,
        email: email,
        salt: salt,
        passwordHash: passwordHash,
        iterations: PBKDF2_ITERATIONS
      };

      accounts.push(newAccount);

      try {
        localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
      } catch (error) {
        showStatus("The browser could not save this demo account. Check local storage availability.", true);
        return;
      }

      completeSignIn(newAccount);
      registerForm.reset();
    } catch (error) {
      showStatus("The demo account could not be created in this browser.", true);
    } finally {
      setFormBusy(registerForm, false);
    }
  });

  window.addEventListener("needle:auth-updated", function (event) {
    updateAccountView();

    if (event.detail && event.detail.signedOut) {
      showStatus("You have signed out of your local demo account.", false);
    }
  });

  updateAccountView();

  // A user who already has a session can continue to the planned checkout page.
  if (
    readSession() &&
    new URLSearchParams(window.location.search).get("return") === "checkout.html"
  ) {
    window.location.replace("checkout.html");
  }
}());
