(function () {
  "use strict";

  const form = document.querySelector("#contact-form");
  const confirmation = document.querySelector("#contact-confirmation");

  if (!form || !confirmation) {
    return;
  }

  // The project has no backend, so validate locally and show a clear demo confirmation.
  form.addEventListener("submit", function (event) {
    event.preventDefault();

    if (!form.reportValidity()) {
      return;
    }

    const nameField = form.querySelector("#contact-name");
    const visitorName = nameField.value.trim();

    confirmation.textContent = "Thanks, " + visitorName + ". Your message passed the demo form check. No message was sent or stored.";
    confirmation.hidden = false;
    form.reset();
    confirmation.focus();
  });
}());
