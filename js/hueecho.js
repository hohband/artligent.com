const slider = document.querySelector('.scene input');
const scene = slider.parentElement;
const styles = document.querySelector('.styles');
const label = scene.querySelector('.after');
const result = document.getElementById('result');
const error = document.querySelector('.error');

slider.hidden = styles.hidden = document.querySelector('.demo figcaption').hidden = false;
slider.addEventListener('input', () => {
    scene.style.setProperty('--split', slider.value + '%');
    scene.querySelector('.before').hidden = slider.value < 22;
    label.hidden = slider.value > 78;
});

// Keep the current comparison visible until the requested image is ready.
let pending;
styles.addEventListener('click', async event => {
    const button = event.target.closest('button');
    if (!button) return;
    const next = new Image();
    pending = next;
    error.hidden = true;
    next.src = button.dataset.src;
    try {
        await next.decode();
        if (pending !== next) return;
        result.src = next.src;
        label.textContent = button.textContent;
        styles.querySelector('[aria-pressed=true]').setAttribute('aria-pressed', 'false');
        button.setAttribute('aria-pressed', 'true');
        if (slider.value > 78) {
            slider.value = 42;
            slider.dispatchEvent(new Event('input'));
        }
    } catch {
        if (pending === next) error.hidden = false;
    }
});
