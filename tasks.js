
const catalog = [
    {
        id: "toejvask",
        name: "Tøjvask",
        img: "icons/toejvask.png"
    },
    {
        id: "sodavand",
        name: "Sodavand",
        img: "icons/sodavand.png"
    },
    {
        id: "koekken",
        name: "Køkkentjans",
        img: "icons/koekken.png"
    },
    {
        id: "papir",
        name: "Papirskrald",
        img: "icons/papir.png"
    },
    {
        id: "stoevsuge",
        name: "Støvsuge",
        img: "icons/stoevsuge.svg"
    },
    {
        id: "postkasse",
        name: "Postkasse",
        img: "icons/postkasse.svg"
    },
    {
        id: "kaffe",
        name: "Lave kaffe",
        img: "icons/kaffe.svg"
    },
    {
        id: "fjernsyn",
        name: "Fjernsyn",
        img: "icons/fjernsyn.svg"
    }
];

// Ingen opgaver aktiveres automatisk
const defaults = [];

const customKey = 'opgaver-custom-v7';

// Indlæs brugerens egne opgaver
try {
    const saved = JSON.parse(
        localStorage.getItem(customKey) || '[]'
    );

    if (Array.isArray(saved)) {
        catalog.push(
            ...saved.filter(t =>
                t &&
                typeof t.id === 'string' &&
                t.id.startsWith('custom_') &&
                typeof t.name === 'string' &&
                typeof t.img === 'string'
            )
        );
    }

} catch (e) {}

// Gem brugerens egne opgaver
function saveCustom(tasks) {
    localStorage.setItem(
        customKey,
        JSON.stringify(tasks)
    );
}

// Hent manuelt aktiverede opgaver
function activeTasks() {
    try {
        const v = JSON.parse(
            localStorage.getItem('opgaver-active-v5')
        );

        return Array.isArray(v)
            ? v.filter(id =>
                catalog.some(t => t.id === id)
            )
            : defaults.slice();

    } catch (e) {
        return defaults.slice();
    }
}

// Opret opgaveknap
function tile(t, fn) {

    const b = document.createElement('button');

    b.setAttribute('aria-label', t.name);

    const img = document.createElement('img');

    img.src = t.img;
    img.alt = t.name;

    b.append(img);

    if (t.id.startsWith('custom_')) {

        b.style.cssText =
            'background:#30465a;color:white;width:100%;font:inherit';

        img.style.cssText =
            'width:100%;aspect-ratio:4/3;object-fit:cover';

        const title = document.createElement('span');

        title.textContent = t.name;

        title.style.cssText =
            'display:block;padding:12px 6px;font-weight:700;font-size:clamp(16px,4vw,28px);overflow-wrap:anywhere';

        b.append(title);
    }

    b.onclick = fn;

    return b;
}
