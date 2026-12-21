/**
 * Fuente común de las quince fichas técnicas para la retícula web y la escena A-Frame.
 * Las coordenadas anchor se expresan en metros dentro del sistema local del modelo.
 */
window.GIGABYTE_GA8I945GMF_COMPONENTS = {
    model: "Gigabyte GA-8I945GMF, revisión 1.x",
    references: [
        "https://www.gigabyte.com/Motherboard/GA-8I945GMF-rev-1x/sp",
        "https://www.gigabyte.com/Motherboard/GA-8I945GMF-rev-1x/support#support-dl-manual"
    ],
    items: {
        lga775: {
            name: "Zócalo LGA775",
            label: "LGA775",
            image: "./assets/icons/socket.png",
            imageAlt: "Ilustración esquemática de un zócalo LGA775",
            identification: "Socket Intel LGA775 (Socket T).",
            description: "Aloja el procesador y establece sus conexiones eléctricas con la placa. La compatibilidad concreta depende de la lista de CPU y de la versión de BIOS.",
            location: "Zona superior derecha, rodeada por la alimentación del procesador.",
            relation: "Se conecta al chipset Intel 945G y a los reguladores de tensión próximos.",
            anchor: [0.068, 0.036, -0.027]
        },
        ddr2: {
            name: "Ranuras de memoria DDR2",
            label: "DDR2",
            image: "./assets/icons/ram2.png",
            imageAlt: "Ilustración esquemática de módulos de memoria DDR2",
            identification: "4 ranuras DDR2; hasta 4 GB, 1,8 V, doble canal y módulos DDR2-667/533/400.",
            description: "Permiten instalar la memoria RAM, que mantiene temporalmente los datos e instrucciones usados por el procesador.",
            location: "Mitad inferior derecha, en cuatro ranuras paralelas.",
            relation: "El chipset 945G accede a la memoria; la capacidad máxima total indicada por GIGABYTE es 4 GB.",
            anchor: [0.037, 0.036, 0.071]
        },
        pcieX16: {
            name: "Ranura PCI Express x16",
            label: "PCIe x16",
            image: "./assets/icons/PCIe x16.png",
            imageAlt: "Ilustración esquemática de una ranura PCI Express x16",
            identification: "1 ranura PCI Express x16.",
            description: "Conecta tarjetas de expansión que requieren un enlace de gran ancho de banda, especialmente tarjetas gráficas.",
            location: "Zona central izquierda, junto a las ranuras PCI.",
            relation: "El sistema también incorpora gráficos Intel GMA950 en el chipset 945G; la tarjeta gráfica es una expansión opcional.",
            anchor: [-0.039, 0.031, -0.028]
        },
        pcieX1: {
            name: "Ranura PCI Express x1",
            label: "PCIe x1",
            image: "./assets/icons/PCIe x1.png",
            imageAlt: "Ilustración esquemática de una ranura PCI Express x1",
            identification: "1 ranura PCI Express x1.",
            description: "Admite tarjetas de expansión compatibles, como algunas tarjetas de red o controladoras.",
            location: "Borde izquierdo, por encima de las ranuras PCI.",
            relation: "Pertenece al sistema de expansión PCI Express del chipset.",
            anchor: [-0.105, 0.030, -0.071]
        },
        pci: {
            name: "Ranuras PCI",
            label: "PCI",
            image: "./assets/icons/PCI.png",
            imageAlt: "Ilustración esquemática de ranuras PCI convencionales",
            identification: "2 ranuras PCI convencionales.",
            description: "Permiten instalar tarjetas de expansión diseñadas para el bus PCI, habitual en equipos de generaciones anteriores.",
            location: "Mitad izquierda, debajo de la ranura PCI Express x1.",
            relation: "Son distintas de PCI Express: una tarjeta PCI no se instala en una ranura PCIe.",
            anchor: [-0.074, 0.030, -0.044]
        },
        northbridge: {
            name: "Chipset norte Intel 945G",
            label: "Chipset 945G",
            image: "./assets/icons/Disipador.png",
            imageAlt: "Ilustración esquemática del disipador del chipset norte",
            identification: "Intel 945G Express con gráficos integrados Intel Graphics Media Accelerator 950 (GMA950).",
            description: "Coordina funciones centrales de la plataforma, incluida la comunicación con la memoria y los gráficos integrados.",
            location: "Zona central, bajo el disipador dorado.",
            relation: "Se relaciona con el procesador, la memoria DDR2, la salida VGA y el chipset sur ICH7.",
            anchor: [-0.007, 0.036, -0.002]
        },
        southbridge: {
            name: "Chipset sur Intel ICH7",
            label: "Chipset ICH7",
            image: "./assets/icons/chip.png",
            imageAlt: "Ilustración esquemática de un circuito integrado",
            identification: "Intel I/O Controller Hub 7 (ICH7).",
            description: "Gestiona varias comunicaciones de entrada/salida de la placa y enlaza dispositivos periféricos con el sistema.",
            location: "Mitad inferior izquierda, junto a las conexiones de almacenamiento.",
            relation: "Controla interfaces de la placa como SATA, IDE/PATA y USB.",
            anchor: [-0.080, 0.030, 0.053]
        },
        sata: {
            name: "Conectores SATA",
            label: "SATA",
            image: "./assets/icons/sata.png",
            imageAlt: "Ilustración esquemática de conectores SATA",
            identification: "Interfaz SATA de hasta 3 Gb/s, gestionada por el chipset ICH7.",
            description: "Conectan unidades de almacenamiento compatibles, como discos duros y unidades ópticas.",
            location: "Borde inferior izquierdo, junto al chipset sur.",
            relation: "Los datos pasan por el controlador de almacenamiento del ICH7; el cable de alimentación de la unidad es independiente.",
            anchor: [-0.090, 0.030, 0.083]
        },
        ide: {
            name: "Conector IDE (PATA)",
            label: "IDE / PATA",
            image: "./assets/icons/IDE.png",
            imageAlt: "Ilustración esquemática de un conector IDE",
            identification: "Conector paralelo ATA de 40 pines.",
            description: "Conecta unidades ATA/ATAPI de generaciones anteriores mediante un cable plano.",
            location: "Borde inferior, a la izquierda del conector ATX principal.",
            relation: "Comparte el subsistema de entrada/salida del chipset ICH7; no es el mismo estándar que SATA.",
            anchor: [-0.004, 0.030, 0.107]
        },
        atx24: {
            name: "Conector principal ATX de 24 pines",
            label: "ATX 24 pines",
            image: "./assets/icons/ATX 24 pines.png",
            imageAlt: "Ilustración esquemática de un conector ATX de 24 pines",
            identification: "Entrada principal de alimentación ATX, 24 contactos.",
            description: "Recibe alimentación de la fuente y distribuye varias líneas de tensión a la placa.",
            location: "Borde inferior derecho, junto a las ranuras de memoria.",
            relation: "Complementa la alimentación auxiliar ATX12V de cuatro pines para el procesador.",
            anchor: [0.056, 0.030, 0.113]
        },
        atx12v: {
            name: "Conector auxiliar ATX12V",
            label: "ATX12V",
            image: "./assets/icons/atx12v-4pines.png",
            imageAlt: "Ilustración esquemática de un conector ATX12V de cuatro pines",
            identification: "Conector de alimentación auxiliar de 4 pines.",
            description: "Entrega alimentación de 12 V a la etapa reguladora que abastece al procesador.",
            location: "Borde superior derecho, cerca del zócalo LGA775.",
            relation: "Se utiliza junto con el conector ATX principal; no sustituye la alimentación de 24 pines.",
            anchor: [0.087, 0.030, -0.090]
        },
        cmos: {
            name: "Pila RTC/CMOS",
            label: "Pila CMOS",
            image: "./assets/icons/Pila CMOS.png",
            imageAlt: "Ilustración esquemática de una pila CMOS",
            identification: "Pila de respaldo del reloj en tiempo real (RTC) y de los datos de configuración.",
            description: "Mantiene el reloj y ciertos ajustes cuando el equipo está desconectado de la alimentación principal.",
            location: "Esquina inferior izquierda.",
            relation: "La configuración se lee y aplica durante el arranque por medio del firmware BIOS.",
            anchor: [-0.096, 0.030, 0.108]
        },
        capacitors: {
            name: "Condensadores de alimentación",
            label: "Condensadores",
            image: "./assets/icons/condensed.png",
            imageAlt: "Ilustración esquemática de condensadores",
            identification: "Componentes pasivos de filtrado y desacoplo; se resaltan las posiciones principales modeladas.",
            description: "Ayudan a suavizar variaciones rápidas y a estabilizar la alimentación eléctrica de los circuitos.",
            location: "Alrededor del zócalo y en la zona derecha de la placa.",
            relation: "Trabajan con la etapa reguladora de tensión, especialmente cerca del procesador.",
            anchor: [0.083, 0.035, -0.045]
        },
        rearIO: {
            name: "Puertos de entrada/salida traseros",
            label: "Puertos traseros",
            image: "./assets/icons/Puertos traseros2.png",
            imageAlt: "Ilustración esquemática de los puertos traseros",
            identification: "La ficha de la placa incluye PS/2, VGA, USB, RJ-45 Gigabit, audio HD, IEEE 1394 y conexiones serie/paralelo.",
            description: "Permiten conectar periféricos externos, una pantalla, la red y dispositivos de audio.",
            location: "A lo largo del borde superior de la placa.",
            relation: "La VGA puede utilizar los gráficos GMA950 integrados; la escena agrupa esta zona en una selección.",
            anchor: [0.010, 0.030, -0.1135]
        },
        bios: {
            name: "BIOS del sistema",
            label: "BIOS",
            image: "./assets/icons/chip.png",
            imageAlt: "Ilustración esquemática del circuito de BIOS",
            identification: "Memoria flash que almacena el firmware de inicialización; no se deduce capacidad ni versión a partir de la fotografía.",
            description: "Inicializa y comprueba el hardware y prepara el proceso de arranque del sistema operativo.",
            location: "Zona central izquierda, junto a la serigrafía «BIOS».",
            relation: "Lee los ajustes mantenidos por la pila RTC/CMOS y configura dispositivos como CPU y memoria.",
            anchor: [-0.076, 0.030, 0.016]
        }
    }
};
