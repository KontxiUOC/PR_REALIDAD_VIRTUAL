/**
 * Genera los botones de la retícula y conecta su selección con el diálogo nativo.
 * La carga diferida de imágenes reduce trabajo inicial sin cambiar el orden de los datos.
 */
document.addEventListener("DOMContentLoaded", function () {
    var list = document.querySelector("#componentes-lista");
    var data = window.GIGABYTE_GA8I945GMF_COMPONENTS;

    if (!list || !data) {
        return;
    }

    var dialog = document.querySelector("#component-dialog");
    var dialogClose = document.querySelector("#dialog-close");

    Object.keys(data.items).forEach(function (key) {
        var item = data.items[key];
        var button = document.createElement("button");
        var image = document.createElement("img");
        var title = document.createElement("span");

        button.type = "button";
        button.className = "component-button";
        button.setAttribute("aria-haspopup", "dialog");
        title.textContent = item.name;
        image.src = item.image;
        image.alt = item.imageAlt;
        image.loading = "lazy";
        image.width = 108;
        image.height = 108;
        button.append(image, title);
        button.addEventListener("click", function () {
            openComponent(item);
        });
        list.appendChild(button);
    });

    if (dialogClose) {
        dialogClose.addEventListener("click", function () {
            dialog.close();
        });
    }

    if (dialog) {
        dialog.addEventListener("click", function (event) {
            if (event.target === dialog) {
                dialog.close();
            }
        });
    }

    /**
     * Actualiza el contenido accesible de la ficha y muestra el diálogo modal.
     * @param {Object} item Datos descriptivos del componente seleccionado.
     */
    function openComponent(item) {
        if (!dialog) {
            return;
        }
        document.querySelector("#dialog-title").textContent = item.name;
        var image = document.querySelector("#dialog-image");
        image.src = item.image;
        image.alt = item.imageAlt;
        document.querySelector("#dialog-identification").textContent = item.identification;
        document.querySelector("#dialog-description").textContent = item.description;
        document.querySelector("#dialog-location").textContent = item.location;
        document.querySelector("#dialog-relation").textContent = item.relation;
        if (typeof dialog.showModal === "function") {
            dialog.showModal();
        } else {
            dialog.setAttribute("open", "");
        }
    }
});
