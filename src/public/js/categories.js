
const deleteForms = document.querySelectorAll(".delete-form");

deleteForms.forEach(form => {
    form.addEventListener("submit", event => {
        const productCount = Number(form.dataset.productCount);

        if (productCount > 0) {
            const confirmed = window.confirm(
                `This category contains ${productCount} product(s).\n\n` +
                "Deleting this category will permanently delete all its products.\n\n" +
                "Are you sure you want to continue?"
            );

            if (!confirmed) {
                event.preventDefault();
                return;
            }

            form.querySelector('[name="deleteProducts"]').value = "true";
        }
    });
});
