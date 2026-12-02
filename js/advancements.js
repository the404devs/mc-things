let lang_lookup = {};

async function loadAdvancements() {
    const KEYS = ["minecraft:story", "minecraft:nether", "minecraft:end", "minecraft:adventure", "minecraft:husbandry"];

    const response1 = await fetch('data/advancements.json');
    const advancements = await response1.json();
    const response2 = await fetch('data/advancement-lang-keys.json');
    lang_lookup = await response2.json();

    // console.log(Object.keys(advancements));

    for (let key in advancements) {
        let isActualAdvancement = false;
        KEYS.forEach(validKey => {
            if (key.includes(validKey)) {
                isActualAdvancement = true;
                return;
            }
        });
        if (isActualAdvancement) {
            // console.log(key);
            card(advancements[key], key)
        }
    }

    sortElems(document.querySelector("#card-container"), ".card");
}

function card(advancement, key) {
    // console.log(key);

    //todo: look up localized name
    // const advName = titleCase(key.split("/")[1].replaceAll("_", " "));

    const advName = lang_lookup[`advancements.${key.split("/")[0].replace("minecraft:","")}.${key.split("/")[1]}.title`];
    const advDesc = lang_lookup[`advancements.${key.split("/")[0].replace("minecraft:","")}.${key.split("/")[1]}.description`];
    const advIcon = lang_lookup[`advancements.${key.split("/")[0].replace("minecraft:","")}.${key.split("/")[1]}.icon`];

    if (!advName || !advIcon) {
        console.error(`Failed to find: advancements.${key.split("/")[0].replace("minecraft:","")}.${key.split("/")[1]}.title`)
    }

    const container = document.getElementById("card-container");
    const card = document.createElement("div");
    card.className = "card";
    const header = document.createElement("h3");
    header.textContent = advName;
    header.style.flexBasis = "40%"

    const subheader = document.createElement("h4");
    subheader.textContent = advDesc;


    const icon = document.createElement("img");
    icon.src = `./img/${advIcon}.png`;
    const links = document.createElement("div");
    links.className = "link-container";
    links.style.flexDirection = "column";
    const criteria = advancement.criteria;

    let singleCrit = false;
    let value;
    let latest_date = new Date(1970, 0, 1);
    Object.keys(criteria).forEach(crit => {
        const row = document.createElement("div");
        row.className = "criteria";
        const name = document.createElement("span");
        name.className = "advName";
        // console.log(crit);
        name.textContent = titleCase(crit.replaceAll("armor_trim_", "").replaceAll("armor_trimmed_", "").replaceAll("_smithing_template_smithing_trim", "").replaceAll("_", " ").replaceAll("minecraft:", ""));
        value = document.createElement("span");
        value.className = "advValue";

        if (Object.keys(criteria).length > 1) {
            row.appendChild(name);
            row.appendChild(value);
            links.appendChild(row);
        }

        const date = new Date(Date.parse(criteria[crit]));
        if (date.valueOf() >= latest_date.valueOf()) {
            latest_date = date;
        }
        const prettyDate = date.toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
        value.textContent = prettyDate;

        if (Object.keys(criteria).length > 1) {
            row.appendChild(name);
            row.appendChild(value);
            row.setAttribute("sort_key", date.valueOf());
            links.appendChild(row);
        } else {
            singleCrit = true;
        }
    });

    card.appendChild(icon);
    card.appendChild(header);
    if (!singleCrit)  {
        value = document.createElement("span");
        value.className = "advValue";
        const prettyDate = latest_date.toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
        value.textContent = prettyDate;
    } 
    card.append(value);
    card.appendChild(subheader);
    card.appendChild(links);

    card.setAttribute("sort_key", latest_date.valueOf());


    sortElems(card.querySelector(".link-container"), ".criteria");

    container.appendChild(card);
}

function sortElems(parent, className) {
  const cards = Array.from(parent.querySelectorAll(className));

  cards
    .sort((a, b) => {
      const aKey = parseFloat(a.getAttribute('sort_key'));
      const bKey = parseFloat(b.getAttribute('sort_key'));
      return aKey - bKey;
    })
    .forEach(card => parent.appendChild(card));
}

function titleCase(str) {
  return str.toLowerCase().split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
}


loadAdvancements();