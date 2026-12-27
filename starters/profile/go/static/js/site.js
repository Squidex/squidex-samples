for (const slider of document.querySelectorAll('[data-slider]')) {
    const list = slider.querySelector('ul');
    const dots = slider.querySelector('[data-slider-dots]');
    const [previous, next] = slider.querySelectorAll('[data-slider-step]');

    const getWidth = () => list.firstElementChild?.clientWidth || 1;
    const getIndex = () => Math.round(list.scrollLeft / getWidth());

    const goTo = index => list.scrollTo({ left: index * getWidth(), behavior: 'smooth' });

    const update = () => {
        const index = getIndex();
        const steps = Math.round((list.scrollWidth - list.clientWidth) / getWidth());

        previous.disabled = index === 0;
        next.disabled = index >= steps;

        [...dots.children].forEach((dot, i) => {
            dot.hidden = steps === 0 || i > steps;
            dot.classList.toggle('opacity-75', i === index);
            dot.classList.toggle('opacity-25', i !== index);
        });

        previous.classList.toggle('xl:flex', steps > 0);
        next.classList.toggle('xl:flex', steps > 0);
    };

    previous.addEventListener('click', () => goTo(getIndex() - 1));
    next.addEventListener('click', () => goTo(getIndex() + 1));

    [...dots.children].forEach((dot, i) => dot.addEventListener('click', () => goTo(i)));

    list.addEventListener('scroll', update);
    new ResizeObserver(update).observe(list);
}

for (const button of document.querySelectorAll('[data-show-more]')) {
    button.addEventListener('click', () => {
        for (const item of button.previousElementSibling.children) {
            item.hidden = false;
        }

        button.remove();
    });
}

for (const button of document.querySelectorAll('[data-dialog]')) {
    button.addEventListener('click', () => document.getElementById(button.dataset.dialog).showModal());
}
