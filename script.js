const fetchBtn = document.getElementById("fetch-btn");
const colorBarsContainer = document.getElementById("color-bars");
const baseHexEl = document.getElementById("base-hex");
const baseSwatch = document.getElementById("base-swatch");
const errorMsg = document.getElementById("error-msg");
const seedPicker = document.getElementById("seed-picker");
const schemeSelect = document.getElementById("scheme-select");
const toast = document.getElementById("toast");

let baseColor = seedPicker.value.replace("#", "");
let currentScheme = schemeSelect.value;

/* update swatch display */
function updateSwatch(hex) {
	baseHexEl.textContent = `#${hex}`;
	baseSwatch.style.background = `#${hex}`;
}

/* copy feedback */
function showToast(msg = "Copied!") {
	toast.textContent = msg;
	toast.style.display = "block";
	clearTimeout(toast._timeout);
	toast._timeout = setTimeout(() => {
		toast.style.display = "none";
	}, 1200);
}

/* attach copy listeners to hex labels */
function wireCopyable() {
	document.querySelectorAll(".hex-label.copyable").forEach(el => {
		el.addEventListener("click", async () => {
			const txt = el.textContent.trim();
			try {
				await navigator.clipboard.writeText(txt);
				showToast(`${txt} copied`);
			} catch {
				showToast("Copy failed");
			}
		});
		el.addEventListener("keydown", async (e) => {
			if (e.key === "Enter" || e.key === " ") {
				e.preventDefault();
				el.click();
			}
		});
	});
}

/* fetch scheme from API and apply */
async function fetchScheme() {
	errorMsg.style.display = "none";
	baseColor = seedPicker.value.replace("#", "");
	currentScheme = schemeSelect.value;
	const url = `https://www.thecolorapi.com/scheme?hex=${encodeURIComponent(baseColor)}&mode=${encodeURIComponent(currentScheme)}&count=5`;

	try {
		fetchBtn.disabled = true;
		fetchBtn.textContent = "Loading...";
		const res = await fetch(url);
		if (!res.ok) throw new Error(`HTTP ${res.status}`);
		const data = await res.json();
		const colors = data.colors || [];
		if (!colors.length) throw new Error("No colors returned");

		// update base swatch to seed color (keep user seed)
		updateSwatch(baseColor);

		// rebuild bars
		colorBarsContainer.innerHTML = "";
		colors.forEach(c => {
			const hex = c.hex.value.toUpperCase();
			const bar = document.createElement("div");
			bar.className = "bar";
			bar.style.background = hex;
			bar.dataset.hex = hex;
			bar.innerHTML = `
        <div class="label-container">
          <div class="hex-label copyable" tabindex="0">${hex}</div>
        </div>
      `;
			colorBarsContainer.appendChild(bar);
		});

		// rewire copy
		wireCopyable();
	} catch (err) {
		console.error(err);
		errorMsg.textContent = "Failed to fetch color scheme. Try again.";
		errorMsg.style.display = "block";
	} finally {
		fetchBtn.disabled = false;
		fetchBtn.textContent = "Get color scheme";
	}
}

/* initial wiring */
seedPicker.addEventListener("input", (e) => {
	const val = e.target.value;
	updateSwatch(val.replace("#", ""));
});
schemeSelect.addEventListener("change", () => {
	currentScheme = schemeSelect.value;
});
fetchBtn.addEventListener("click", fetchScheme);
wireCopyable();
