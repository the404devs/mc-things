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

    sortElems(document.querySelector("#primary"), ".stat");
}

function card(advancement, key) {

    const advName = lang_lookup[`advancements.${key.split("/")[0].replace("minecraft:","")}.${key.split("/")[1]}.title`];
    const advDesc = lang_lookup[`advancements.${key.split("/")[0].replace("minecraft:","")}.${key.split("/")[1]}.description`];
    const advIcon = lang_lookup[`advancements.${key.split("/")[0].replace("minecraft:","")}.${key.split("/")[1]}.icon`];

    if (!advName || !advIcon) {
        console.error(`Failed to find: advancements.${key.split("/")[0].replace("minecraft:","")}.${key.split("/")[1]}.title`)
    }

    const container = document.getElementById("primary");
    const card = document.createElement("div");
    card.className = "stat sb";
    const header = document.createElement("h3");
    header.textContent = advName;
    header.style.flexBasis = "40%"

    const subheader = document.createElement("span");
    subheader.textContent = advDesc;
    subheader.className = "fancy";


    const icon = document.createElement("img");
    icon.src = `./img/${advIcon}.png`;
    const footer = document.createElement("div");
    footer.className = "stat-footer";
    

    footer.appendChild(subheader);

    const criteria = advancement.criteria;

    let singleCrit = false;
    let globvalue;
    let latest_date = new Date(1970, 0, 1);

    if (Object.keys(criteria).length > 1) {
        const collapsable = document.createElement("div");
        collapsable.className = "collapsable";

        const toggle = document.createElement("button");
        toggle.className = "expandToggle";
        toggle.textContent = "+";
        toggle.onclick = function () {
            this.classList.toggle('open');
            const panel = this.nextElementSibling;
            panel.classList.toggle('open');

            if (panel.classList.contains("open")) {
                this.textContent = "-";
            } else {
                this.textContent = "+";
            }
        }


        Object.keys(criteria).forEach(crit => {
            const row = document.createElement("span");
            row.className = "criteria"; 
            row.textContent = titleCase(crit.replaceAll("armor_trim_", "").replaceAll("armor_trimmed_", "").replaceAll("_smithing_template_smithing_trim", "").replaceAll("_", " ").replaceAll("minecraft:", ""));
            
            const value = document.createElement("b");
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

            if (prettyDate == "") {
                console.error(row.textContent)
            }

            value.textContent = prettyDate;
            row.appendChild(value);
            row.setAttribute("sort_key", date.valueOf());


            collapsable.appendChild(row);
        });


        footer.appendChild(toggle);
        footer.appendChild(collapsable);
        sortElems(collapsable, ".criteria");

    } else {
        singleCrit = true;
        globvalue = document.createElement("b");
        const date = new Date(Date.parse(criteria[Object.keys(criteria)[0]]));
        if (date.valueOf() >= latest_date.valueOf()) {
            latest_date = date;
        }
        const prettyDate = date.toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
        globvalue.textContent = prettyDate;
    }


    const group = document.createElement("div");
    group.className = "group";
    group.appendChild(icon);
    group.appendChild(header);
    card.appendChild(group);
    if (!singleCrit)  {
        const value = document.createElement("b");
        const prettyDate = latest_date.toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
        value.textContent = prettyDate;
        card.append(value);
    } else {
        card.append(globvalue);
    }
    card.appendChild(footer);

    card.setAttribute("sort_key", latest_date.valueOf());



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