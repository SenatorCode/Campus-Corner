
document.addEventListener("DOMContentLoaded", () => {
    const categorySelect = document.querySelector("#categoryId");
    const expiryDateGroup = document.querySelector("#expiry-date-group");
    const expiryDateInput = document.querySelector("#expiryDate");

    if (!categorySelect || !expiryDateGroup || !expiryDateInput) {
        return;
    }

    function updateExpiryField() {
        const selectedOption =
            categorySelect.options[categorySelect.selectedIndex];

        const requiresExpiry =
            selectedOption.dataset.requiresExpiry === "true";

        expiryDateGroup.hidden = !requiresExpiry;
        expiryDateInput.required = requiresExpiry;

        if (!requiresExpiry) {
            expiryDateInput.value = "";
        }
    }

    categorySelect.addEventListener("change", updateExpiryField);

    // Handle previously selected categories after form validation errors.
    updateExpiryField();
});
