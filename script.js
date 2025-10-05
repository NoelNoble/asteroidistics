/* script.js — Meteor Explorer (Fully Updated: Filter, Mass Toggle, Elaborated Modals) */

const API_ENDPOINT = "https://data.nasa.gov/resource/gh4g-9sfh.json?$limit=1000";

/* DOM Elements */
const listView = document.getElementById("listView");
const emptyView = document.getElementById("empty");
const searchInput = document.getElementById("search");
const topicSearch = document.getElementById("topicSearch");
const filterType = document.getElementById("filterType");
const sortBy = document.getElementById("sortBy");
const refreshBtn = document.getElementById("refreshBtn");
const toggleThemeBtn = document.getElementById("toggleTheme");
const toggleMassUnitBtn = document.getElementById("toggleMassUnit");
const modal = document.getElementById("modal");
const modalBody = document.getElementById("modalBody");
const modalClose = document.getElementById("modalClose");

// Advanced Filter DOM
const minMassInput = document.getElementById("minMass");
const minMassUnitLabel = document.getElementById("minMassUnit");

/* Navigation Buttons */
const btnLocations = document.getElementById("btnLocations");
const btnVelocity = document.getElementById("btnVelocity");
const btnPrevention = document.getElementById("btnPrevention");
const btnExplanation = document.getElementById("btnExplanation");
const btnInputParameters = document.getElementById("btnInputParameters"); 


/* Global State */
let meteors = [];
let useKilograms = false; 

/* Fallback sample data */
const FALLBACK = [
  { name: "Abee", recclass: "Chondrite", year: "1952-01-01T00:00:00.000", mass: "107000", fall: "Fell", reclat: "54.216", reclong: "-113.00" },
  { name: "Zagami", recclass: "Shergottite", year: "1962-01-01T00:00:00.000", mass: "18000", fall: "Fell", reclat: "27.600", reclong: "12.750" },
  { name: "ALH 84001", recclass: "Martian", year: "1984-01-01T00:00:00.000", mass: "1930", fall: "Found", reclat: "-80.171", reclong: "100.951" },
  { name: "Sikhote-Alin", recclass: "Iron, IIB", year: "1947-01-01T00:00:00.000", mass: "23000000", fall: "Fell", reclat: "46.160", reclong: "134.650" }
];

/* MAPPING AND UTILITIES */
const CLASS_ICONS = {
    'iron': '🔩',
    'chondrite': '🪨',
    'achondrite': '🛰️', 
    'martian': '🔴', 
    'fall': '🔥',
    'found': '📍',
    'default': '🌠'
};

const navButtons = [btnLocations, btnVelocity, btnInputParameters, btnPrevention, btnExplanation];

function getMeteorIcon(recclass) {
    const cls = (recclass || "").toLowerCase();
    if (cls.includes('iron')) return CLASS_ICONS.iron;
    if (cls.includes('chondrite')) return CLASS_ICONS.chondrite;
    if (cls.includes('achondrite') || cls.includes('shergottite')) return CLASS_ICONS.achondrite;
    if (cls.includes('martian')) return CLASS_ICONS.martian;
    return CLASS_ICONS.default;
}

function showInfoModal(buttonElement, title, contentHTML) {
    // Set Active Navigation State
    navButtons.forEach(btn => {
        btn.classList.remove('active');
        btn.setAttribute('aria-current', 'false');
    });
    if (buttonElement) {
        buttonElement.classList.add('active');
        buttonElement.setAttribute('aria-current', 'true');
    }

    modalBody.innerHTML = `<h2>${title}</h2>` + contentHTML;
    modal.classList.add("open");
}

function formatMass(mass) {
    const massValue = parseFloat(mass);
    if (isNaN(massValue)) return "N/A";

    if (useKilograms) {
        // Convert to kg and limit decimal places
        return massValue > 1000 
            ? `${(massValue / 1000).toLocaleString(undefined, { maximumFractionDigits: 2 })} kg` 
            : `${massValue.toLocaleString()} g`; 
    } else {
        return `${massValue.toLocaleString()} g`;
    }
}


/** * MOCK FUNCTION for External Search (using Google API is external to this code block) */
async function googleSearch(query) {
    console.log("MOCK SEARCH RUNNING for query:", query);
    await new Promise(resolve => setTimeout(resolve, 800)); 

    const lowerQuery = query.toLowerCase();

    if (lowerQuery.includes('bennu')) {
        return [
            { 
                title: "Asteroid Bennu: OSIRIS-REx Sample Return", 
                url: "https://science.nasa.gov/solar-system/asteroids/bennu/", // Updated URL
                snippet: "Bennu is a carbonaceous near-Earth asteroid that was the target of the OSIRIS-REx mission, with samples returned in 2023." 
            },
        ];
    } else if (lowerQuery.includes('dart') || lowerQuery.includes('dimorphos')) {
        return [
            { 
                title: "DART Mission: Deflecting an Asteroid", 
                url: "https://science.nasa.gov/solar-system/asteroids/didymos-dimorphos/", // Updated to the system page
                snippet: "The Double Asteroid Redirection Test (DART) successfully demonstrated the kinetic impactor technique on Dimorphos, a moonlet of Didymos." 
            },
        ];
    } else if (lowerQuery.includes('chelyabinsk')) {
        return [
            { 
                title: "Chelyabinsk Meteor Airburst - 2013 Event", 
                url: "https://en.wikipedia.org/wiki/Chelyabinsk_meteor", 
                snippet: "A superbolide that entered Earth's atmosphere over Russia on 15 February 2013, causing widespread property damage." 
            },
        ];
    } else if (lowerQuery.includes('apophis')) {
        return [
            { 
                title: "Asteroid Apophis: Close Earth Approach 2029", 
                url: "https://science.nasa.gov/solar-system/asteroids/apophis/", // Updated URL
                snippet: "A large near-Earth asteroid that will safely pass extremely close to Earth in 2029. Its orbit is closely monitored." 
            },
        ];
    } else if (lowerQuery.includes('didymos')) {
        return [
            { 
                title: "Didymos Binary System: DART Target", 
                url: "https://science.nasa.gov/solar-system/asteroids/didymos-dimorphos/", // Updated URL
                snippet: "The Didymos/Dimorphos system was the target of the DART kinetic impactor test." 
            },
        ];
    } else if (lowerQuery.includes('tunguska')) {
        return [
            { 
                title: "Tunguska Event: 1908 Siberian Airburst", 
                url: "https://en.wikipedia.org/wiki/Tunguska_event", 
                snippet: "A massive explosion over Siberia in 1908, believed to be the airburst of a large meteoroid or comet fragment." 
            },
        ];
    } else if (lowerQuery.includes('vredefort')) {
        return [
            { 
                title: "Vredefort Crater: Largest Confirmed Impact Structure", 
                url: "https://en.wikipedia.org/wiki/Vredefort_crater", 
                snippet: "Located in South Africa, this is the largest confirmed impact structure on Earth, caused by an impact over 2 billion years ago." 
            },
        ];
    }

    // Default return for general queries
    return [
        { title: "Planetary Defense Coordination Office (PDCO)", url: "https://www.nasa.gov/planetarydefense/", snippet: "NASA's office for detecting, tracking, and characterizing Near-Earth Objects (NEOs)." },
        { title: "NASA Asteroid Watch", url: "https://www.jpl.nasa.gov/asteroid-watch", snippet: "Public information center for NASA's efforts to find and track Near-Earth Objects." }
    ];
}
async function loadData() {
    listView.innerHTML = `<div class="loading-indicator">Fetching records from NASA...</div>`;
    emptyView.hidden = true;

    try {
        const res = await fetch(API_ENDPOINT);
        if (!res.ok) throw new Error(`HTTP Error: ${res.status}`);
        
        const data = await res.json();
        // Filter for records with necessary display data
        meteors = data.filter(m => m.name && m.year && (m.mass || m.recclass)); 
        
        renderList();
    } catch (err) {
        console.error("Data loading failed:", err.message);
        listView.innerHTML = `
            <div class="error-message">
                <strong>🛰️ Data Load Error:</strong> ${err.message}. <br>
                Falling back to a sample dataset. Please try refreshing later.
            </div>
        `;
        meteors = FALLBACK;
        renderList(); 
    }
}


function renderList() {
    const query = searchInput.value.toLowerCase();
    const minMassValue = parseFloat(minMassInput.value) || 0;
    
    // Convert minMassValue to grams for consistent filtering
    const minMassGrams = useKilograms ? minMassValue * 1000 : minMassValue;


    let results = meteors.filter(m => {
        // 1. Text Search Filter
        const passesSearch = (
            (m.name || "").toLowerCase().includes(query) ||
            (m.recclass || "").toLowerCase().includes(query) ||
            (m.year || "").includes(query.substring(0, 4)) ||
            (m.fall || "").toLowerCase().includes(query)
        );

        // 2. Minimum Mass Filter
        const meteorMass = parseFloat(m.mass) || 0;
        const passesMinMass = meteorMass >= minMassGrams;

        return passesSearch && passesMinMass;
    });

    // 3. Class Type Filter
    if (filterType.value !== "all") {
      results = results.filter(m =>
        (m.recclass || "").toLowerCase().includes(filterType.value)
      );
    }
    
    // 4. Sorting
    if (sortBy.value === "recency") {
      results.sort((a, b) => new Date(b.year) - new Date(a.year));
    } else if (sortBy.value === "massDesc") {
      results.sort((a, b) => (b.mass || 0) - (a.mass || 0));
    } else if (sortBy.value === "massAsc") {
      results.sort((a, b) => (a.mass || 0) - (b.mass || 0));
    }

    listView.innerHTML = "";
    if (!results.length) {
      emptyView.hidden = false;
      emptyView.textContent = "No records found matching your current filter criteria."
      return;
    }
    emptyView.hidden = true;

    results.forEach(m => {
      const card = document.createElement("div");
      card.className = "card";
      card.tabIndex = 0;

      const icon = getMeteorIcon(m.recclass);
      const displayMass = formatMass(m.mass);
      
      const thumb = document.createElement("div");
      thumb.className = "thumb";
      thumb.textContent = icon;

      const meta = document.createElement("div");
      meta.className = "meta";
      const cardTitle = m.name || (m.recclass || "Unknown"); 

      const shortLocation = m.reclat && m.reclong 
        ? `${parseFloat(m.reclat).toFixed(1)}°, ${parseFloat(m.reclong).toFixed(1)}°` 
        : "Location N/A";
      
      meta.innerHTML = `
          <h3>${cardTitle}</h3>
          <p>Class: ${m.recclass || "N/A"}</p>
          <div class="tags">
              <span class="tag">${m.fall === 'Fell' ? CLASS_ICONS.fall : CLASS_ICONS.found} ${m.fall || "Unknown"}</span>
              <span class="tag">🗓️ ${m.year ? new Date(m.year).getFullYear() : "N/A"}</span>
              <span class="tag">⚖️ ${displayMass}</span>
              <span class="tag">📍 ${shortLocation}</span>
          </div>
      `;

      card.appendChild(thumb);
      card.appendChild(meta);
      card.addEventListener("click", () => showDetails(m));
      card.addEventListener("keydown", (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              showDetails(m);
          }
      });

      listView.appendChild(card);
    });
}

function showDetails(m) {
    // Standard detail modal
    navButtons.forEach(btn => {
        btn.classList.remove('active');
        btn.setAttribute('aria-current', 'false');
    }); 

    const name = m.name || "Unknown Meteorite";
    const massGrams = m.mass ? `${parseFloat(m.mass).toLocaleString()} g` : "Unknown";
    const massKg = m.mass ? `${(m.mass / 1000).toLocaleString(undefined, { maximumFractionDigits: 2 })} kg` : "N/A";
    const year = m.year ? new Date(m.year).getFullYear() : "Unknown";
    const fallStatus = m.fall || "Unknown";
    const location = m.reclat && m.reclong ? `${parseFloat(m.reclat).toFixed(4)}°, ${parseFloat(m.reclong).toFixed(4)}°` : "Unknown";
    
    const mapLink = m.reclat && m.reclong 
        ? `<p class="small-note"><a href="http://googleusercontent.com/maps.google.com/5{m.reclat},${m.reclong}" target="_blank" rel="noopener noreferrer">🌍 View ${name} location on Google Maps</a></p>`
        : `<p class="small-note">Location data (lat/long) not available for this record.</p>`;

    modalBody.innerHTML = `
        <h2>${name} (${year})</h2>
        <div class="pro-box">
            <p><strong>🔬 Classification:</strong> ${m.recclass || "N/A"}</p>
            <p><strong>🔥 Status:</strong> ${fallStatus} ${fallStatus === 'Fell' ? '(Observed Fall)' : '(Found Specimen)'}</p>
            <p><strong>⚖️ Mass (g):</strong> ${massGrams}</p>
            <p><strong>⚖️ Mass (kg):</strong> ${massKg}</p>
            <p><strong>🧭 Coordinates:</strong> ${location}</p>
        </div>
        ${mapLink}
        <div class="small-note" style="margin-top: 15px;">
            <p>Note: Meteorite Landings data may contain older, non-standard mass/location values. Mass is often reported *after* fragmentation.</p>
        </div>
    `;
    modal.classList.add("open");
}

async function searchRelatedTopics() {
    const query = topicSearch.value.trim();

    if (!query) {
        showInfoModal(null, "Topic Search", "Please enter a specific name (e.g., 'Bennu', 'DART') or a general concept.");
        return;
    }

    modalBody.innerHTML = `<h2>Searching External Topics for: "${query}"</h2><div class="loading-indicator">Searching external resources...</div>`;
    modal.classList.add("open");

    try {
        const searchContext = `NASA ${query} asteroid meteor`; 
        const searchResults = await googleSearch(searchContext);
        
        let content = `
            <h2>External Search Results for: "${query}"</h2>
            <p class="canvas-subtitle">Showing results related to NASA, asteroids, and meteors:</p>
            <div class="pro-box" style="margin-top: 20px;">
        `;
        
        if (searchResults && searchResults.length > 0) {
            content += '<ul>';
            searchResults.slice(0, 5).forEach(result => {
                const displayTitle = result.title || "No Title Available";
                const displaySnippet = result.snippet ? `${result.snippet.substring(0, 120)}...` : "No description available.";
                
                content += `
                    <li>
                        <strong><a href="${result.url}" target="_blank" rel="noopener noreferrer">${displayTitle}</a></strong>
                        <p class="small" style="margin-top: 2px;">${displaySnippet}</p>
                    </li>
                `;
            });
            content += '</ul>';
        } else {
            content += '<p class="error-message" style="margin: 0; border: none; background: none; color: var(--muted);">No relevant external results found for this query.</p>';
        }
        
        content += '</div>';

        showInfoModal(null, "Related Topics Search", content);
        topicSearch.value = '';

    } catch (error) {
        console.error("External search failed:", error);
        modalBody.innerHTML = `
            <h2>Search Error 🚨</h2>
            <div class="error-message">Failed to perform external search. Please check your connection or try again.</div>
        `;
    }
}


/* MODAL CONTENT DEFINITIONS (Elaborated) */

btnInputParameters.addEventListener("click", (e) => {
    const content = `
        <h2>Impact Modeling: Inputs & Outputs 💥</h2>
        <p>To accurately model the consequences of an impact, scientists define key inputs and run specialized simulations to generate crucial outputs for risk assessment.</p>
        
        <div class="pro-box">
            <h3>1. Asteroid Characteristics (Inputs)</h3>
            <ul>
                <li><strong>📏 Asteroid Size (Diameter in Meters):</strong> The **primary factor** determining kinetic energy. Objects over 100m can cause regional devastation.</li>
                <li><strong>⚖️ Mass & Density (Composition):</strong> Dictates the mass for a given size. **Iron** is denser and retains velocity longer; **carbonaceous chondrites** are 'rubble piles' that fragment easily, causing airbursts.</li>
            </ul>
        </div>
        
        <div class="pro-box">
            <h3>2. Trajectory & Target Variables (Inputs)</h3>
            <ul>
                <li><strong>🚀 Velocity & Trajectory Angle:</strong> Since energy is proportional to the square of velocity ($E \propto v^2$), higher speeds amplify destruction. A shallow entry angle means more energy is dissipated in the atmosphere.</li>
                <li><strong>📍 Impact Location (Land/Ocean/Air):</strong> Land impacts cause seismic shock and craters. **Ocean impacts** are modeled to determine devastating **tsunami** generation.</li>
            </ul>
        </div>

        <div class="pro-box" style="border-left: 4px solid var(--neon);">
            <h3>3. SIMULATION OUTPUTS (Results)</h3>
            <p>These actionable results guide preparation and response planning:</p>
            <ul>
                <li><strong>Crater size, blast radius:</strong> The extent of the **pressure wave** (shockwave) causing catastrophic structural failure.</li>
                <li><strong>Thermal radiation range:</strong> The distance where heat from the airburst/impact fireball causes **severe burns** (third-degree).</li>
                <li><strong>Seismic shockwave radius:</strong> The area where ground shaking causes non-structural or structural damage (e.g., equivalent to a magnitude 5+ earthquake).</li>
                <li><strong>Tsunami wave height & reach:</strong> The primary metric for ocean impacts, used to issue coastal inundation warnings.</li>
                <li><strong>Estimated casualties/damage:</strong> Calculated by overlaying output radii onto **population density and infrastructure maps**.</li>
            </ul>
        </div>

        <p class="small-note">Software like NASA's Impact Effects Program models these scenarios to inform Planetary Defense protocols.</p>
    `;
    showInfoModal(e.currentTarget, "Impact Modeling: Inputs & Outputs", content);
});

btnLocations.addEventListener("click", (e) => {
    const content = `
        <h2>Meteorite Locations & Global Distribution 📍</h2>
        <p>The precise **latitude and longitude** coordinates in the catalog are fundamental for scientific study and recovery efforts. These points mark where a specimen was either observed to fall or found.</p>
        <div class="pro-box">
            <h3>Importance of Coordinates:</h3>
            <ul>
                <li><strong>Defining Strewn Fields:</strong> For observed falls, the coordinates anchor the larger **strewn field**—the elliptical area where fragments of the fragmented meteoroid are scattered.</li>
                <li><strong>Planetary Dynamics:</strong> The global pattern of meteorite falls and finds helps scientists map out the orbital paths that bring specific asteroid types from the Main Belt into an Earth-crossing trajectory.</li>
                <li><strong>Bias in Find Locations:</b> Hot and cold deserts (Antarctica, Sahara) are overrepresented in the 'Found' records because the arid climate preserves the meteorites well and the specimens are easily visible against the plain landscape.</li>
            </ul>
            <p class="small-note">The app's data typically reflects the *discovery* location for 'Found' samples, which may be far from where the meteorite initially landed.</p>
        </div>
    `;
    showInfoModal(e.currentTarget, "Exact Locations", content);
});

btnVelocity.addEventListener("click", (e) => {
    const content = `
        <h2>Meteor Velocities & Kinetic Energy 🚀</h2>
        <p>Meteors are fragments of asteroids or comets striking Earth at speeds ranging from a minimum of **11 km/s** (Earth's escape velocity) to a maximum of **72 km/s** (the fastest possible solar system impact). Their velocity is the key to their destructive potential.</p>
        <div class="pro-box">
            <h3>Velocity's Role in Impact:</h3>
            <ul>
                <li><strong>Exponential Energy:</strong> Since kinetic energy is proportional to velocity squared ($E = \frac{1}{2}mv^2$), even slight differences in initial speed can result in orders of magnitude greater energy release upon impact or airburst.</li>
                <li><strong>Atmospheric Friction:</strong> The entry speed determines how much atmospheric braking occurs. Faster, smaller, or less dense objects fragment and burn up higher, causing less surface damage but a powerful **airburst**.</li>
                <li><strong>Crater Formation:</strong> Only massive, very fast, and dense objects (like iron meteoroids) retain enough speed to create a deep, destructive crater on the surface.</li>
            </ul>
        </div>
        <div class="small-note">The Chelyabinsk meteor (2013) entered at approximately 19 km/s. It exploded as an airburst around 30 km up, releasing energy equivalent to 500 kilotons of TNT.</div>
    `;
    showInfoModal(e.currentTarget, "Meteor Velocities", content);
});

btnPrevention.addEventListener("click", (e) => {
    const content = `
        <h2>Planetary Defense: Deflection Strategies 🛡️</h2>
        <p>Planetary Defense focuses on detecting Near-Earth Objects (NEOs) with a long warning time—ideally 10+ years—to execute a small course correction that ensures the object misses Earth.</p>
        <div class="pro-box">
            <h3>Current & Conceptual Methods:</h3>
            <ul>
                <li><strong>Kinetic Impactor (Proven):</strong> A spacecraft (e.g., DART) crashes directly into the NEO to nudge it off course by transferring momentum. This is the most technologically mature method.</li>
                <li><strong>Gravity Tractor (Passive):</strong> A heavy spacecraft flies alongside the asteroid; its weak but continuous gravity field gently pulls the asteroid into a safer orbit over months or years. Ideal for fragile "rubble pile" asteroids.</li>
                <li><strong>ERNS Concept:</strong> The proposed **Electromagnetic Railgun Network System** would deploy a series of high-velocity kinetic projectiles, offering a scalable, non-nuclear method of deflection.</li>
            </ul>
        </div>
        <p class="small-note">The effectiveness of deflection relies entirely on **early detection**; the longer the warning, the less energy is needed to save the planet.</p>
    `;
    showInfoModal(e.currentTarget, "Prevention Methods (ERNS Concept)", content);
});

btnExplanation.addEventListener("click", (e) => {
    const content = `
        <h2>App Explanation & Data Source 📊</h2>
        <p>This application serves as a dual-purpose tool: a visual explorer for the **NASA Meteorite Landings Catalog** and an educational resource for Planetary Defense concepts.</p>
        <div class="pro-box">
            <h3>Data and Features:</h3>
            <ul>
                <li><strong>Data Source:</strong> All meteorite records are derived from NASA's official public dataset, containing confirmed 'Fell' and 'Found' specimens.</li>
                <li><strong>Mass Unit Toggle:</strong> The ⚖️ button allows instant switching of all mass displays and the minimum mass filter between **grams (g)** (standard for the catalog) and **kilograms (kg)** (more practical for large objects).</li>
                <li><strong>Planetary Defense Focus:</strong> The top navigation provides detailed educational content on the key parameters for **impact simulation** (size, velocity, location) and the leading **deflection strategies**.</li>
            </ul>
        </div>
        <p class="small-note">The dataset is large; data is filtered to ensure only records with confirmed names, years, and classifications are displayed for high-quality visualization.</p>
    `;
    showInfoModal(e.currentTarget, "Explanation & Data Source", content);
});

btnSimulationOutputs.addEventListener("click", (e) => {
    // Content based on the image, using the same styling as other modals
    const content = `
        <div class="pro-box" style="border-left: 4px solid var(--neon);">
            <h2>SIMULATION OUTPUTS</h2>
            <p>These are the actionable results generated by specialized impact models, used for risk assessment and planning:</p>
            <ul>
                <li><strong>Crater size, blast radius:</strong> The extent of the **pressure wave** (shockwave) causing catastrophic structural failure.</li>
                <li><strong>Thermal radiation range:</strong> The distance where heat from the airburst/impact fireball causes **severe burns** (third-degree).</li>
                <li><strong>Seismic shockwave radius:</strong> The area where ground shaking causes non-structural or structural damage (e.g., equivalent to a magnitude 5+ earthquake).</li>
                <li><strong>Tsunami wave height & reach:</strong> The primary metric for ocean impacts, used to issue coastal inundation warnings.</li>
                <li><strong>Estimated casualties/damage:</strong> Calculated by overlaying output radii onto **population density and infrastructure maps**.</li>
            </ul>
            <p class="small-note" style="margin-top: 15px;">
                You can view the specific inputs that generate these results by clicking the '💥 Input Parameter' button.
            </p>
        </div>
    `;
    showInfoModal(e.currentTarget, "Impact Simulation Outputs 📊", content);
});



/* Event Listeners */
modalClose.addEventListener("click", () => modal.classList.remove("open"));
refreshBtn.addEventListener("click", loadData);

// Theming
toggleThemeBtn.addEventListener("click", () => {
    document.body.classList.toggle("theme-dark");
    document.body.classList.toggle("theme-light");
});

// Filtering and Sorting
searchInput.addEventListener("input", renderList);
filterType.addEventListener("change", renderList);
sortBy.addEventListener("change", renderList);
minMassInput.addEventListener("input", renderList);
minMassInput.addEventListener("change", renderList);

// External Search
topicSearch.addEventListener("keydown", (e) => {
    if (e.key === 'Enter') {
        e.preventDefault(); 
        searchRelatedTopics();
    }
});

// Toggle Mass Unit (Logic integrated with renderList)
toggleMassUnitBtn.addEventListener("click", () => {
    useKilograms = !useKilograms;
    const unitText = useKilograms ? "kg" : "g";
    
    // Update button and filter label
    toggleMassUnitBtn.textContent = `⚖️ Toggle Mass (${unitText})`;
    minMassInput.placeholder = `Min Mass (${unitText})`;
    minMassUnitLabel.textContent = unitText;
    
    // Re-render the list to update all displayed masses and re-apply the minimum mass filter
    renderList();
});

// Initial data load
loadData();