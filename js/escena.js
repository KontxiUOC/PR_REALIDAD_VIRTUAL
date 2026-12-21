/**
 * Registra el modelo A-Frame y coordina la exploración 3D y la experiencia WebXR.
 * La geometría y las hitboxes usan metros en coordenadas locales; el modo compacto solo
 * modifica la composición visual del visor integrado en Inicio.
 * Referencias: https://aframe.io/docs/1.6.0/, https://immersive-web.github.io/hit-test/
 * y https://immersive-web.github.io/dom-overlays/.
 */
(function () {
    var boardData = window.GIGABYTE_GA8I945GMF_COMPONENTS;
    // Proporción del área de renderizado de escritorio con la franja de controles reservada.
    var COMPACT_REFERENCE_ASPECT = 584 / 563;

    if (new URLSearchParams(window.location.search).get("compacto") === "1"
        && new URLSearchParams(window.location.search).get("modo") !== "ar") {
        // La clase se aplica antes de inicializar A-Frame para que calcule el tamaño del canvas reservado.
        document.documentElement.classList.add("compact-view");
    }

    /** Asigna una colección de atributos A-Frame y devuelve la entidad configurada. */
    function setAttributes(element, values) {
        Object.keys(values).forEach(function (name) {
            element.setAttribute(name, values[name]);
        });
        return element;
    }

    /** Crea y adjunta una entidad A-Frame con los atributos indicados. */
    function addEntity(parent, tag, values) {
        var element = document.createElement(tag || "a-entity");
        setAttributes(element, values || {});
        parent.appendChild(element);
        return element;
    }

    /** Construye un prisma con dimensiones en metros en el sistema local de la placa. */
    function addBox(parent, id, position, dimensions, color, material) {
        return addEntity(parent, "a-box", {
            id: id,
            position: position.join(" "),
            width: dimensions[0],
            height: dimensions[1],
            depth: dimensions[2],
            color: color,
            material: material || "roughness: 0.8"
        });
    }

    /** Construye un cilindro para componentes de perfil circular. */
    function addCylinder(parent, id, position, radius, height, color, segments) {
        return addEntity(parent, "a-cylinder", {
            id: id,
            position: position.join(" "),
            radius: radius,
            height: height,
            color: color,
            "segments-radial": segments || 12,
            material: "roughness: 0.55"
        });
    }

    /** Añade una caja invisible que asocia una región espacial con una ficha de componente. */
    function addHitArea(parent, id, component, position, dimensions) {
        var area = addBox(
            parent,
            id,
            position,
            dimensions,
            "#FFFFFF",
            "shader: flat; transparent: true; opacity: 0; depthWrite: false"
        );
        area.classList.add("selectable-zone");
        area.setAttribute("data-component", component);
        return area;
    }

    AFRAME.registerComponent("board-model", {
        init: function () {
            this.buildModel();
        },

        /**
         * Construye la placa por grupos semánticos sobre la textura fotográfica.
         * Los volúmenes seleccionables se mantienen separados de la geometría visible.
         */
        buildModel: function () {
            var root = this.el;
            var board = addBox(root, "motherboard-base", [0, 0, 0], [0.244, 0.0016, 0.244], "#172B3B", "roughness: 1; metalness: 0");
            board.setAttribute("material", "roughness: 1; metalness: 0");
            addEntity(root, "a-plane", {
                id: "board-photo",
                position: "0 0.00081 0",
                width: 0.244,
                height: 0.244,
                rotation: "-90 0 0",
                material: "src: #board-texture; shader: flat; side: double"
            });

            // El marco y la palanca del zócalo mantienen abierto el centro fotografiado.
            var socket = addEntity(root, "a-entity", { id: "socket-cpu-lga775", position: "0.068 0.00214 -0.027" });
            [
                [[0, 0, 0.0262], [0.052, 0.0025, 0.0024]],
                [[0, 0, -0.0262], [0.052, 0.0025, 0.0024]],
                [[0.0248, 0, 0], [0.0024, 0.0025, 0.050]],
                [[-0.0248, 0, 0], [0.0024, 0.0025, 0.050]]
            ].forEach(function (bar, index) {
                addBox(socket, "socket-frame-" + index, bar[0], bar[1], "#B7BEC1", "roughness: 0.45; metalness: 0.35");
            });
            var lever = addEntity(socket, "a-entity", { id: "socket-retention-lever", position: "0 0.0015 0" });
            addBox(lever, "socket-lever-long", [-0.030, 0, 0], [0.0016, 0.0014, 0.040], "#AAB1B3", "roughness: 0.4; metalness: 0.45");
            addBox(lever, "socket-lever-end-a", [-0.0285, 0, -0.0195], [0.0045, 0.0014, 0.0016], "#AAB1B3", "roughness: 0.4; metalness: 0.45");
            addBox(lever, "socket-lever-end-b", [-0.0285, 0, 0.0195], [0.0045, 0.0014, 0.0016], "#AAB1B3", "roughness: 0.4; metalness: 0.45");

            // Las cuatro ranuras DDR2 se representan con perfiles finos sobre los contactos fotografiados.
            [0.0556, 0.0625, 0.0791, 0.0860].forEach(function (z, index) {
                var slot = addEntity(root, "a-entity", { id: "ranura-ddr2-" + (index + 1), position: "0.037 0.00189 " + z });
                var color = index % 2 ? "#A93632" : "#C9A444";
                addBox(slot, "ddr-rail-a-" + index, [0, 0, -0.0017], [0.151, 0.002, 0.0016], color);
                addBox(slot, "ddr-rail-b-" + index, [0, 0, 0.0017], [0.151, 0.002, 0.0016], color);
            });

            // Las aletas del disipador mantienen su baja altura para no ocultar la textura.
            var heatsink = addEntity(root, "a-entity", { id: "disipador-chipset", position: "-0.007 0.00366 -0.002" });
            [-0.0205, -0.0123, -0.0041, 0.0041, 0.0123, 0.0205].forEach(function (z, index) {
                addBox(heatsink, "heatsink-fin-" + index, [0, 0, z], [0.044, 0.0055, 0.0028], "#C49A45", "roughness: 0.85; metalness: 0.12");
            });

            // Los perfiles de expansión conservan las muescas y aberturas de las ranuras originales.
            var pcieX1 = addEntity(root, "a-entity", { id: "ranura-pcie-x1", position: "-0.105 0.00189 -0.071" });
            [[-0.010, 0.012], [0.0095, 0.013]].forEach(function (part, index) {
                addBox(pcieX1, "pcie-x1-left-" + index, [-0.003, 0, part[0]], [0.0022, 0.0025, part[1]], "#24292B");
                addBox(pcieX1, "pcie-x1-right-" + index, [0.003, 0, part[0]], [0.0022, 0.0025, part[1]], "#24292B");
            });
            var pcieX16 = addEntity(root, "a-entity", { id: "ranura-pcie-x16", position: "-0.039 0.00189 -0.028" });
            [-0.025, 0.025].forEach(function (z, index) {
                addBox(pcieX16, "pcie-x16-left-" + index, [-0.003, 0, z], [0.0022, 0.0026, 0.040], "#252A2C");
                addBox(pcieX16, "pcie-x16-right-" + index, [0.003, 0, z], [0.0022, 0.0026, 0.040], "#252A2C");
            });
            [-0.085, -0.063].forEach(function (x, slotIndex) {
                var pci = addEntity(root, "a-entity", { id: "ranura-pci-" + (slotIndex + 1), position: x + " 0.00189 -0.044" });
                [-0.025, 0.025].forEach(function (z, index) {
                    addBox(pci, "pci-" + slotIndex + "-left-" + index, [-0.0032, 0, z], [0.0022, 0.0025, 0.040], "#D8D4C9");
                    addBox(pci, "pci-" + slotIndex + "-right-" + index, [0.0032, 0, z], [0.0022, 0.0025, 0.040], "#D8D4C9");
                });
            });

            // Se añaden los componentes secundarios con volúmenes pequeños y discretos.
            var cmos = addEntity(root, "a-entity", { id: "pila-cmos", position: "-0.096 0 0.108" });
            addCylinder(cmos, "cmos-body", [0, 0.00261, 0], 0.0095, 0.0034, "#343A3D");
            addCylinder(cmos, "cmos-cap", [0, 0.00501, 0], 0.0085, 0.0012, "#A9AFB0");

            var capacitors = addEntity(root, "a-entity", { id: "condensadores-principales" });
            [
                [0.034, 0.00491, -0.090],
                [0.053, 0.00491, -0.090],
                [0.066, 0.00491, -0.087],
                [0.112, 0.00491, -0.047],
                [0.112, 0.00491, -0.022],
                [0.112, 0.00491, 0.002]
            ].forEach(function (position, index) {
                addCylinder(capacitors, "condensador-vrm-" + (index + 1), position, 0.0042, 0.008, "#9FA8AA");
            });

            var southbridge = addEntity(root, "a-entity", { id: "chipset-sur", position: "-0.080 0 0.053" });
            addBox(southbridge, "southbridge-package", [0, 0.00191, 0], [0.028, 0.0018, 0.028], "#31564D");
            addBox(southbridge, "southbridge-top", [0, 0.00361, 0], [0.022, 0.0014, 0.022], "#202B2A");

            [[-0.100, "sata-1"], [-0.081, "sata-2"]].forEach(function (item) {
                var sata = addEntity(root, "a-entity", { id: "conector-" + item[1], position: item[0] + " 0.00391 0.083" });
                addBox(sata, item[1] + "-housing", [0, 0, 0], [0.016, 0.006, 0.020], "#D98A24");
                addBox(sata, item[1] + "-opening", [0, 0.0035, 0], [0.011, 0.001, 0.012], "#272B29");
            });

            // El perfil del IDE deja libre la abertura para que la fotografía de pines siga visible.
            var ide = addEntity(root, "a-entity", { id: "conector-ide", position: "-0.004 0.00391 0.107" });
            addBox(ide, "ide-edge-a", [0, 0, -0.0041], [0.060, 0.006, 0.0018], "#A92F2F");
            addBox(ide, "ide-edge-b", [0, 0, 0.0041], [0.060, 0.006, 0.0018], "#A92F2F");
            addBox(ide, "ide-end-a", [-0.0285, 0, 0], [0.003, 0.006, 0.0064], "#A92F2F");
            addBox(ide, "ide-end-b", [0.0285, 0, 0], [0.003, 0.006, 0.0064], "#A92F2F");

            var atx24 = addEntity(root, "a-entity", { id: "conector-atx-24pin", position: "0.056 0.00541 0.113" });
            addBox(atx24, "atx24-housing", [0, 0, 0], [0.052, 0.009, 0.014], "#D8D8D2");
            addBox(atx24, "atx24-opening", [0, 0.005, 0], [0.044, 0.001, 0.008], "#343A39");
            var atx12 = addEntity(root, "a-entity", { id: "conector-atx-12v", position: "0.087 0.00391 -0.090" });
            addBox(atx12, "atx12-housing", [0, 0, 0], [0.016, 0.006, 0.012], "#D9D9D2");
            addBox(atx12, "atx12-opening", [0, 0.0035, 0], [0.010, 0.001, 0.007], "#292E2E");

            // Los puertos traseros se agrupan como una única región interactiva.
            [
                ["ps2", -0.063, 0.018, "#555B61", "#574A6A"],
                ["usb-1", -0.024, 0.025, "#878D8E", "#24292A"],
                ["vga", 0.007, 0.028, "#9DA1A0", "#344E63"],
                ["usb-lan", 0.039, 0.020, "#858B8D", "#252A2B"],
                ["db25", 0.083, 0.030, "#8F9291", "#534859"]
            ].forEach(function (port) {
                var entity = addEntity(root, "a-entity", { id: "puerto-trasero-" + port[0], position: port[1] + " 0.00341 -0.1135" });
                addBox(entity, "port-body-" + port[0], [0, 0, 0], [port[2], 0.005, 0.014], port[3]);
                addBox(entity, "port-opening-" + port[0], [0, 0.00285, 0], [port[2] * 0.72, 0.0007, 0.008], port[4]);
            });

            // Las 25 zonas invisibles agrupan las regiones físicas en las quince fichas disponibles.
            var areas = [
                ["zona-hit-lga775", "lga775", [0.068, 0.007, -0.027], [0.062, 0.016, 0.062]],
                ["zona-hit-ddr2-1", "ddr2", [0.037, 0.0085, 0.0556], [0.158, 0.014, 0.012]],
                ["zona-hit-ddr2-2", "ddr2", [0.037, 0.0085, 0.0625], [0.158, 0.014, 0.012]],
                ["zona-hit-ddr2-3", "ddr2", [0.037, 0.0085, 0.0791], [0.158, 0.014, 0.012]],
                ["zona-hit-ddr2-4", "ddr2", [0.037, 0.0085, 0.0860], [0.158, 0.014, 0.012]],
                ["zona-hit-pcie-x16", "pcieX16", [-0.039, 0.008, -0.028], [0.012, 0.016, 0.096]],
                ["zona-hit-pcie-x1", "pcieX1", [-0.105, 0.008, -0.071], [0.012, 0.016, 0.038]],
                ["zona-hit-pci-1", "pci", [-0.085, 0.008, -0.044], [0.012, 0.016, 0.096]],
                ["zona-hit-pci-2", "pci", [-0.063, 0.008, -0.044], [0.012, 0.016, 0.096]],
                ["zona-hit-chipset-norte", "northbridge", [-0.007, 0.008, -0.002], [0.050, 0.016, 0.054]],
                ["zona-hit-chipset-sur", "southbridge", [-0.080, 0.008, 0.053], [0.034, 0.016, 0.034]],
                ["zona-hit-sata-1", "sata", [-0.100, 0.008, 0.083], [0.018, 0.016, 0.022]],
                ["zona-hit-sata-2", "sata", [-0.081, 0.008, 0.083], [0.018, 0.016, 0.022]],
                ["zona-hit-ide", "ide", [-0.004, 0.009, 0.107], [0.062, 0.016, 0.012]],
                ["zona-hit-atx-24pin", "atx24", [0.056, 0.010, 0.113], [0.054, 0.018, 0.018]],
                ["zona-hit-atx12v", "atx12v", [0.087, 0.009, -0.090], [0.020, 0.016, 0.018]],
                ["zona-hit-pila-cmos", "cmos", [-0.096, 0.009, 0.108], [0.022, 0.016, 0.022]],
                ["zona-hit-condensador-vrm-1", "capacitors", [0.034, 0.009, -0.090], [0.012, 0.016, 0.012]],
                ["zona-hit-condensador-vrm-2", "capacitors", [0.053, 0.009, -0.090], [0.012, 0.016, 0.012]],
                ["zona-hit-condensador-vrm-3", "capacitors", [0.066, 0.009, -0.087], [0.012, 0.016, 0.012]],
                ["zona-hit-condensador-vrm-4", "capacitors", [0.112, 0.009, -0.047], [0.012, 0.016, 0.012]],
                ["zona-hit-condensador-vrm-5", "capacitors", [0.112, 0.009, -0.022], [0.012, 0.016, 0.012]],
                ["zona-hit-condensador-vrm-6", "capacitors", [0.112, 0.009, 0.002], [0.012, 0.016, 0.012]],
                ["zona-hit-puertos-traseros", "rearIO", [0.010, 0.009, -0.1135], [0.180, 0.018, 0.022]],
                ["zona-hit-bios", "bios", [-0.076, 0.008, 0.016], [0.022, 0.016, 0.020]]
            ];
            areas.forEach(function (area) {
                addHitArea(root, area[0], area[1], area[2], area[3]);
            });

            // La etiqueta espacial queda orientada hacia la cámara y solo aparece al seleccionar.
            var label = addEntity(root, "a-entity", { id: "spatial-label", visible: false });
            addEntity(label, "a-plane", {
                position: "0 0 -0.001",
                width: 0.105,
                height: 0.020,
                material: "shader: flat; color: #07121B; transparent: true; opacity: 0.94; side: double"
            });
            addEntity(label, "a-text", {
                id: "spatial-label-text",
                position: "0 0 0.001",
                value: "",
                color: "#FFE000",
                align: "center",
                width: 0.098,
                "wrap-count": 22,
                side: "double"
            });
        }
    });

    AFRAME.registerComponent("board-experience", {
        /**
         * Inicializa el modo 3D o AR, la interfaz y los recursos de interacción.
         * El modo AR comienza en colocación; el visor convencional comienza en exploración.
         */
        init: function () {
            this.isAR = new URLSearchParams(window.location.search).get("modo") === "ar";
            this.mode = this.isAR ? "placement" : "exploration";
            this.hasPlaced = !this.isAR;
            this.selectedComponent = null;
            this.session = null;
            this.hitTestSource = null;
            this.referenceSpace = null;
            this.lastHitMatrix = null;
            this.hasReportedHit = false;
            this.blockSelectUntil = 0;
            this.hitAreas = [];
            this.highlight = null;
            this.pointer = null;
            this.pointers = new Map();
            this.previousPinchDistance = 0;
            this.compactDefaultRadius = null;
            this.raycaster = new THREE.Raycaster();
            this.pointerVector = new THREE.Vector2();
            this.rayOrigin = new THREE.Vector3();
            this.rayDirection = new THREE.Vector3();
            this.rayQuaternion = new THREE.Quaternion();
            this.rayScale = new THREE.Vector3();
            this.cameraQuaternion = new THREE.Quaternion();
            this.boardQuaternion = new THREE.Quaternion();
            this.componentInfo = boardData.items;
            this.isCompact = new URLSearchParams(window.location.search).get("compacto") === "1";
            this.orbit = this.isCompact
                ? { radius: 0.285, yaw: 0.3, pitch: 0.9 }
                : { radius: 0.39, yaw: 0.58, pitch: 0.9 };

            this.board = document.querySelector("#board");
            this.reticle = document.querySelector("#reticle");
            this.camera = document.querySelector("#scene-camera");
            this.status = document.querySelector("#scene-status");
            this.modeLabel = document.querySelector("#scene-mode");
            this.instructions = document.querySelector("#scene-instructions");
            this.overlay = document.querySelector("#xr-overlay");
            this.enterARHelp = document.querySelector("#enter-ar-help");
            this.repositionButton = document.querySelector("#reposition-board");
            this.infoPanel = document.querySelector("#component-info");
            this.infoTitle = document.querySelector("#component-title");
            this.infoIdentification = document.querySelector("#component-identification");
            this.infoDescription = document.querySelector("#component-description");
            this.infoLocation = document.querySelector("#component-location");
            this.infoRelation = document.querySelector("#component-relation");
            this.spatialLabel = document.querySelector("#spatial-label");
            this.spatialLabelText = document.querySelector("#spatial-label-text");
            this.diagnostics = document.querySelector("#diagnostics");

            this.onEnterVR = this.onEnterVR.bind(this);
            this.onExitVR = this.onExitVR.bind(this);
            this.onSelect = this.onSelect.bind(this);
            this.onSessionEnd = this.onSessionEnd.bind(this);
            this.onReposition = this.onReposition.bind(this);
            this.onCloseInfo = this.onCloseInfo.bind(this);
            this.onBeforeXRSelect = this.onBeforeXRSelect.bind(this);
            this.onPanelPointer = this.onPanelPointer.bind(this);
            this.onPointerDown = this.onPointerDown.bind(this);
            this.onPointerMove = this.onPointerMove.bind(this);
            this.onPointerUp = this.onPointerUp.bind(this);
            this.onWheel = this.onWheel.bind(this);
            this.onCompactResize = this.onCompactResize.bind(this);

            this.el.addEventListener("enter-vr", this.onEnterVR);
            this.el.addEventListener("exit-vr", this.onExitVR);
            this.repositionButton.addEventListener("click", this.onReposition);
            document.querySelector("#close-component").addEventListener("click", this.onCloseInfo);
            this.overlay.addEventListener("beforexrselect", this.onBeforeXRSelect, true);
            this.overlay.addEventListener("pointerdown", this.onPanelPointer, true);
            document.querySelector("#rotate-left").addEventListener("click", this.rotateBy.bind(this, -0.3));
            document.querySelector("#rotate-right").addEventListener("click", this.rotateBy.bind(this, 0.3));
            document.querySelector("#zoom-in").addEventListener("click", this.zoomBy.bind(this, -0.04));
            document.querySelector("#zoom-out").addEventListener("click", this.zoomBy.bind(this, 0.04));
            document.querySelector("#reset-view").addEventListener("click", this.resetView.bind(this));

            this.el.addEventListener("loaded", this.onSceneLoaded.bind(this), { once: true });
            window.addEventListener("resize", this.onCompactResize);
            this.updateModeUI();
            this.report("Escena preparada. Modo " + (this.isAR ? "realidad aumentada." : "3D convencional."));
            if (this.isAR) {
                this.checkSupport();
            }
        },

        remove: function () {
            this.el.removeEventListener("enter-vr", this.onEnterVR);
            this.el.removeEventListener("exit-vr", this.onExitVR);
            if (this.canvas) {
                this.canvas.removeEventListener("pointerdown", this.onPointerDown);
                this.canvas.removeEventListener("pointermove", this.onPointerMove);
                this.canvas.removeEventListener("pointerup", this.onPointerUp);
                this.canvas.removeEventListener("pointercancel", this.onPointerUp);
                this.canvas.removeEventListener("wheel", this.onWheel);
            }
            window.removeEventListener("resize", this.onCompactResize);
            this.stopSession();
        },

        onSceneLoaded: function () {
            this.canvas = this.el.canvas || this.el.renderer.domElement;
            this.resizeCompactRenderer();
            this.hitAreas = Array.prototype.slice.call(this.board.querySelectorAll(".selectable-zone"));
            this.hitAreas.forEach(function (area) {
                var componentKey = area.getAttribute("data-component");
                area.object3D.traverse(function (object) {
                    if (object.isMesh) {
                        object.userData.componentKey = componentKey;
                    }
                });
            });
            this.canvas.addEventListener("pointerdown", this.onPointerDown);
            this.canvas.addEventListener("pointermove", this.onPointerMove);
            this.canvas.addEventListener("pointerup", this.onPointerUp);
            this.canvas.addEventListener("pointercancel", this.onPointerUp);
            this.canvas.addEventListener("wheel", this.onWheel, { passive: false });
            document.body.classList.toggle("mode-ar", this.isAR);
            document.body.classList.toggle("mode-3d", !this.isAR);
            document.body.classList.toggle("mode-compact", this.isCompact && !this.isAR);
            this.board.object3D.visible = !this.isAR;
            this.updateOrbit();
            if (this.isAR) {
                this.report("La escena AR está lista. Pulsa el control AR y busca una superficie.");
            } else {
                this.report("Modelo 3D listo. No se solicita acceso a la cámara.");
            }
        },

        /**
         * Ajusta el búfer y la proyección al área del visor que queda sobre los controles.
         * A-Frame dimensiona inicialmente el canvas a toda la ventana del iframe.
         */
        onCompactResize: function () {
            this.resizeCompactRenderer();
        },

        resizeCompactRenderer: function () {
            if (!this.isCompact || this.isAR || !this.canvas || !this.el.renderer || !this.el.camera) {
                return;
            }
            var bounds = this.el.getBoundingClientRect();
            if (!bounds.width || !bounds.height) {
                return;
            }
            this.el.renderer.setSize(bounds.width, bounds.height);
            this.canvas.style.setProperty("height", bounds.height + "px", "important");
            this.el.camera.aspect = bounds.width / bounds.height;
            this.el.camera.updateProjectionMatrix();
            var defaultRadius = this.getCompactRadius(bounds);
            if (this.compactDefaultRadius === null || this.orbit.radius === this.compactDefaultRadius) {
                this.orbit.radius = defaultRadius;
            }
            this.compactDefaultRadius = defaultRadius;
            this.updateOrbit();
        },

        /** Ajusta la distancia de cámara a la proporción real del visor compacto. */
        getCompactRadius: function (bounds) {
            bounds = bounds || this.el.getBoundingClientRect();
            var aspect = bounds.height / bounds.width;
            return 0.285 * Math.max(1, aspect / COMPACT_REFERENCE_ASPECT);
        },

        /** Publica un mensaje de estado y lo incorpora al historial de diagnóstico. */
        report: function (message) {
            this.status.textContent = message;
            var item = document.createElement("li");
            item.textContent = new Date().toLocaleTimeString() + " — " + message;
            this.diagnostics.prepend(item);
        },

        updateModeUI: function () {
            if (this.isAR) {
                document.body.classList.add("mode-ar");
                document.body.classList.remove("mode-3d");
                this.modeLabel.textContent = "Modo: " + (this.mode === "placement" ? "colocación" : "exploración AR");
                this.instructions.textContent = this.mode === "placement"
                    ? (this.hasPlaced ? "Busca otra superficie y toca para recolocar la placa." : "Inicia AR, apunta a una superficie y toca para colocar la placa.")
                    : "Toca un componente resaltable para consultar su ficha.";
                this.enterARHelp.hidden = this.hasPlaced;
                this.repositionButton.hidden = !this.hasPlaced || this.mode === "placement";
            } else {
                this.modeLabel.textContent = "Modo: exploración 3D";
                this.instructions.textContent = "Arrastra para girar; selecciona una zona para leer su ficha.";
                this.enterARHelp.hidden = true;
                this.repositionButton.hidden = true;
            }
        },

        /** Consulta de forma informativa si el contexto ofrece sesiones immersive-ar. */
        checkSupport: function () {
            if (!window.isSecureContext) {
                this.report("WebXR requiere HTTPS o localhost.");
            }
            if (!navigator.xr) {
                this.report("Este navegador no expone navigator.xr; no se puede iniciar AR.");
                return;
            }
            navigator.xr.isSessionSupported("immersive-ar").then(function (supported) {
                this.report(supported ? "El navegador indica que immersive-ar está disponible." : "immersive-ar no está disponible en este navegador.");
            }.bind(this)).catch(function (error) {
                this.report("No se pudo consultar WebXR: " + error.message);
            }.bind(this));
        },

        onEnterVR: function () {
            if (!this.isAR) {
                return;
            }
            this.startSession();
        },

        /**
         * Obtiene la sesión inmersiva de A-Frame y solicita viewer Hit Test y espacio local.
         * La especificación Hit Test proporciona las poses usadas para detectar superficies.
         */
        startSession: async function () {
            var renderer = this.el.renderer;
            var session = renderer && renderer.xr && renderer.xr.getSession();
            if (!session) {
                this.report("No se encontró una sesión WebXR immersive-ar activa.");
                return;
            }
            this.session = session;
            session.addEventListener("select", this.onSelect);
            session.addEventListener("end", this.onSessionEnd);
            try {
                var viewerSpace = await session.requestReferenceSpace("viewer");
                var hitTestSource = await session.requestHitTestSource({ space: viewerSpace });
                var referenceSpace = renderer.xr.getReferenceSpace();
                if (!referenceSpace) {
                    referenceSpace = await session.requestReferenceSpace("local");
                }
                if (this.session !== session) {
                    hitTestSource.cancel();
                    return;
                }
                this.hitTestSource = hitTestSource;
                this.referenceSpace = referenceSpace;
                this.report("Sesión AR y Hit Test activos. Modo " + this.mode + ".");
            } catch (error) {
                this.report("No se pudo iniciar WebXR Hit Test: " + error.message);
            }
        },

        /**
         * Actualiza la etiqueta orientada a cámara y, en colocación, la retícula de superficie.
         * La matriz de pose WebXR se copia sin alterar las dimensiones físicas del modelo.
         */
        tick: function () {
            if (this.selectedComponent && this.el.camera && this.board) {
                this.board.object3D.updateMatrixWorld(true);
                this.spatialLabel.object3D.updateMatrixWorld(true);
                this.el.camera.getWorldQuaternion(this.cameraQuaternion);
                this.board.object3D.getWorldQuaternion(this.boardQuaternion);
                this.spatialLabel.object3D.quaternion.copy(this.boardQuaternion.invert().multiply(this.cameraQuaternion));
            }
            if (!this.isAR || this.mode !== "placement" || !this.session || !this.hitTestSource || !this.referenceSpace) {
                return;
            }
            var frame = this.el.frame || this.el.renderer.xr.getFrame();
            if (!frame) {
                return;
            }
            var results = frame.getHitTestResults(this.hitTestSource);
            if (!results.length) {
                this.lastHitMatrix = null;
                this.reticle.object3D.visible = false;
                if (this.hasReportedHit) {
                    this.report("La retícula ha perdido la superficie. Mueve el teléfono lentamente.");
                    this.hasReportedHit = false;
                }
                return;
            }
            var pose = results[0].getPose(this.referenceSpace);
            if (!pose) {
                return;
            }
            this.lastHitMatrix = new THREE.Matrix4().fromArray(pose.transform.matrix);
            this.reticle.object3D.matrixAutoUpdate = false;
            this.reticle.object3D.matrix.copy(this.lastHitMatrix);
            this.reticle.object3D.matrixWorldNeedsUpdate = true;
            this.reticle.object3D.visible = true;
            if (!this.hasReportedHit) {
                this.report("Superficie detectada. Toca para colocar la placa.");
                this.hasReportedHit = true;
            }
        },

        onSelect: function (event) {
            this.report("Evento select recibido; modo activo: " + this.mode + ".");
            if (performance.now() < this.blockSelectUntil) {
                this.report("Selección descartada para proteger los controles HTML.");
                return;
            }
            if (this.mode === "placement") {
                this.placeBoard();
            } else {
                this.selectFromXR(event);
            }
        },

        /** Aplica al modelo la última pose válida detectada por Hit Test. */
        placeBoard: function () {
            if (!this.lastHitMatrix) {
                this.report("Resultado de colocación: no hay superficie detectada bajo la retícula.");
                return;
            }
            this.board.object3D.matrixAutoUpdate = false;
            this.board.object3D.matrix.copy(this.lastHitMatrix);
            this.board.object3D.matrix.scale(this.board.object3D.scale);
            this.board.object3D.matrixWorldNeedsUpdate = true;
            this.board.object3D.visible = true;
            this.hasPlaced = true;
            this.setMode("exploration", "placa colocada");
            this.report("Placa colocada. La posición permanece fija durante la exploración.");
        },

        /** Convierte el rayo XR a coordenadas de mundo y busca una intersección seleccionable. */
        selectFromXR: function (event) {
            if (!event.frame || !event.inputSource || !event.inputSource.targetRaySpace || !this.referenceSpace) {
                this.report("Resultado del rayo: no se dispone de una pose XR.");
                return;
            }
            var pose = event.frame.getPose(event.inputSource.targetRaySpace, this.referenceSpace);
            if (!pose) {
                this.report("Resultado del rayo: la pose del dispositivo no está disponible.");
                return;
            }
            var rayMatrix = new THREE.Matrix4().fromArray(pose.transform.matrix);
            rayMatrix.decompose(this.rayOrigin, this.rayQuaternion, this.rayScale);
            this.rayDirection.set(0, 0, -1).applyQuaternion(this.rayQuaternion).normalize();
            this.raycaster.ray.origin.copy(this.rayOrigin);
            this.raycaster.ray.direction.copy(this.rayDirection);
            this.el.object3D.updateMatrixWorld(true);
            this.resolveIntersections(this.raycaster.intersectObjects(this.hitAreas.map(function (area) {
                return area.object3D;
            }), true));
        },

        /** Proyecta el puntero del visor 3D a un rayo de cámara para la selección por ratón o toque. */
        selectFromPointer: function (event) {
            var bounds = this.canvas.getBoundingClientRect();
            this.pointerVector.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
            this.pointerVector.y = -((event.clientY - bounds.top) / bounds.height) * 2 + 1;
            this.el.object3D.updateMatrixWorld(true);
            this.raycaster.setFromCamera(this.pointerVector, this.el.camera);
            this.resolveIntersections(this.raycaster.intersectObjects(this.hitAreas.map(function (area) {
                return area.object3D;
            }), true));
        },

        /** Relaciona la primera hitbox intersectada con su ficha en el conjunto compartido. */
        resolveIntersections: function (intersections) {
            if (!intersections.length) {
                this.report("Resultado del rayo: sin intersección con las zonas seleccionables.");
                return;
            }
            var componentKey = intersections[0].object.userData.componentKey;
            var component = this.componentInfo[componentKey];
            if (!component) {
                this.report("Resultado del rayo: la intersección no corresponde a una ficha habilitada.");
                return;
            }
            this.report("Resultado del rayo: intersección con " + component.name + ".");
            this.showComponent(componentKey);
        },

        showComponent: function (key) {
            var item = this.componentInfo[key];
            this.selectedComponent = key;
            this.infoTitle.textContent = item.name;
            this.infoIdentification.textContent = item.identification;
            this.infoDescription.textContent = item.description;
            this.infoLocation.textContent = item.location;
            this.infoRelation.textContent = item.relation;
            this.infoPanel.hidden = false;
            this.spatialLabelText.setAttribute("value", item.label);
            this.spatialLabel.object3D.position.set(item.anchor[0], item.anchor[1], item.anchor[2]);
            this.spatialLabel.setAttribute("visible", true);
            this.spatialLabel.object3D.visible = true;
            this.highlightComponent(key);
            this.report("Componente seleccionado: " + item.name + ".");
        },

        /** Dibuja contornos temporales sobre todas las hitboxes del componente seleccionado. */
        highlightComponent: function (key) {
            this.clearHighlight();
            this.highlight = new THREE.Group();
            this.hitAreas.forEach(function (area) {
                if (area.getAttribute("data-component") !== key) {
                    return;
                }
                var geometry = new THREE.EdgesGeometry(new THREE.BoxGeometry(
                    Number(area.getAttribute("width")) + 0.002,
                    Number(area.getAttribute("height")) + 0.002,
                    Number(area.getAttribute("depth")) + 0.002
                ));
                var material = new THREE.LineBasicMaterial({ color: 0xFFE000, depthTest: false, transparent: true, opacity: 1 });
                var outline = new THREE.LineSegments(geometry, material);
                outline.position.copy(area.object3D.position);
                outline.rotation.copy(area.object3D.rotation);
                outline.scale.copy(area.object3D.scale);
                outline.renderOrder = 1000;
                outline.frustumCulled = false;
                this.highlight.add(outline);
            }, this);
            this.board.object3D.add(this.highlight);
            this.board.object3D.updateMatrixWorld(true);
        },

        clearHighlight: function () {
            if (!this.highlight) {
                return;
            }
            this.highlight.traverse(function (object) {
                if (object.geometry) {
                    object.geometry.dispose();
                }
                if (object.material) {
                    object.material.dispose();
                }
            });
            this.board.object3D.remove(this.highlight);
            this.highlight = null;
        },

        clearSelection: function () {
            this.selectedComponent = null;
            this.clearHighlight();
            this.spatialLabel.setAttribute("visible", false);
            this.spatialLabel.object3D.visible = false;
            this.infoPanel.hidden = true;
        },

        /** Cambia entre colocación y exploración sin alterar la sesión inmersiva. */
        setMode: function (mode, reason) {
            if (this.mode === mode) {
                return;
            }
            var previous = this.mode;
            this.mode = mode;
            this.updateModeUI();
            this.reticle.object3D.visible = false;
            if (mode === "placement") {
                this.lastHitMatrix = null;
                this.hasReportedHit = false;
            }
            this.report("Cambio de modo: " + previous + " → " + mode + (reason ? " (" + reason + ")." : "."));
        },

        onReposition: function (event) {
            event.preventDefault();
            event.stopPropagation();
            this.blockSelectUntil = performance.now() + 700;
            this.clearSelection();
            this.setMode("placement", "solicitud de recolocación");
            this.report("Modo colocación activo. La placa mantiene su posición hasta confirmar otra superficie.");
        },

        onCloseInfo: function (event) {
            event.preventDefault();
            event.stopPropagation();
            this.blockSelectUntil = performance.now() + 700;
            this.clearSelection();
            this.report("Ficha cerrada; no queda ningún componente seleccionado.");
        },

        /** Evita que la interacción destinada al panel DOM active una selección de la escena. */
        onBeforeXRSelect: function (event) {
            event.preventDefault();
            this.blockSelectUntil = performance.now() + 700;
        },

        onPanelPointer: function (event) {
            event.stopPropagation();
            this.blockSelectUntil = performance.now() + 700;
        },

        onExitVR: function () {
            this.stopSession();
            this.report("Sesión AR finalizada.");
        },

        onSessionEnd: function () {
            this.stopSession();
        },

        /** Retira listeners XR, cancela Hit Test y libera el estado de selección al cerrar sesión. */
        stopSession: function () {
            if (this.session) {
                this.session.removeEventListener("select", this.onSelect);
                this.session.removeEventListener("end", this.onSessionEnd);
            }
            if (this.hitTestSource) {
                this.hitTestSource.cancel();
            }
            this.session = null;
            this.hitTestSource = null;
            this.referenceSpace = null;
            this.lastHitMatrix = null;
            this.hasReportedHit = false;
            this.clearSelection();
            if (this.reticle) {
                this.reticle.object3D.visible = false;
            }
        },

        onPointerDown: function (event) {
            this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY, lastX: event.clientX, lastY: event.clientY, moved: false });
            this.canvas.setPointerCapture(event.pointerId);
            if (this.pointers.size === 2) {
                var points = Array.from(this.pointers.values());
                this.previousPinchDistance = Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y);
            }
        },

        /**
         * En el visor convencional gestiona giro y gesto de pinza; los gestos AR quedan a WebXR.
         */
        onPointerMove: function (event) {
            var pointer = this.pointers.get(event.pointerId);
            if (!pointer || this.isAR) {
                return;
            }
            if (Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y) > 5) {
                pointer.moved = true;
            }
            if (this.pointers.size > 1) {
                var points = Array.from(this.pointers.values());
                var distance = Math.hypot(points[0].lastX - points[1].lastX, points[0].lastY - points[1].lastY);
                if (this.previousPinchDistance && distance) {
                    this.orbit.radius = Math.max(0.21, Math.min(0.8, this.orbit.radius * this.previousPinchDistance / distance));
                    this.updateOrbit();
                }
                this.previousPinchDistance = distance;
            } else {
                this.orbit.yaw -= (event.clientX - pointer.lastX) * 0.008;
                this.orbit.pitch = Math.max(0.12, Math.min(1.35, this.orbit.pitch + (event.clientY - pointer.lastY) * 0.006));
                this.updateOrbit();
            }
            pointer.lastX = event.clientX;
            pointer.lastY = event.clientY;
        },

        onPointerUp: function (event) {
            var pointer = this.pointers.get(event.pointerId);
            this.pointers.delete(event.pointerId);
            if (!pointer) {
                return;
            }
            if (!this.isAR && this.pointers.size === 0 && !pointer.moved && this.mode !== "placement") {
                this.selectFromPointer(event);
            }
            if (this.pointers.size < 2) {
                this.previousPinchDistance = 0;
            }
        },

        onWheel: function (event) {
            if (this.isAR) {
                return;
            }
            event.preventDefault();
            this.zoomBy(event.deltaY > 0 ? 0.025 : -0.025);
        },

        /** Actualiza la cámara orbital; sus parámetros solo afectan al modo 3D convencional. */
        updateOrbit: function () {
            if (!this.camera || !this.camera.object3D) {
                return;
            }
            var horizontal = Math.cos(this.orbit.pitch) * this.orbit.radius;
            this.camera.object3D.position.set(
                Math.sin(this.orbit.yaw) * horizontal,
                Math.sin(this.orbit.pitch) * this.orbit.radius,
                Math.cos(this.orbit.yaw) * horizontal
            );
            this.camera.object3D.updateMatrixWorld(true);
            var cameraObject = this.camera.getObject3D("camera");
            if (cameraObject) {
                cameraObject.lookAt(this.isCompact ? -0.0215 : 0, this.isCompact ? -0.035 : 0, 0);
                cameraObject.updateMatrixWorld(true);
            }
        },

        /** Los botones, la rueda y los gestos modifican los mismos parámetros orbitales del visor 3D. */
        rotateBy: function (angle) {
            this.orbit.yaw += angle;
            this.updateOrbit();
        },

        zoomBy: function (amount) {
            this.orbit.radius = Math.max(0.21, Math.min(0.8, this.orbit.radius + amount));
            this.updateOrbit();
        },

        /** Restablece el encuadre inicial específico del visor compacto o de la escena completa. */
        resetView: function () {
            this.orbit = this.isCompact
                ? { radius: this.getCompactRadius(), yaw: 0.3, pitch: 0.9 }
                : { radius: 0.39, yaw: 0.58, pitch: 0.9 };
            this.updateOrbit();
        }
    });
}());
