import { afterNextRender, Component, DestroyRef, type ElementRef, inject, signal, viewChild } from '@angular/core';

@Component({
    selector: 'app-slider',
    templateUrl: './slider.html',
    host: { class: 'scroll-rise relative block' },
})
export class Slider {
    private readonly destroyRef = inject(DestroyRef);

    protected readonly index = signal(0);

    protected readonly dots = signal<number[]>([]);

    protected readonly list = viewChild.required<ElementRef<HTMLElement>>('list');

    constructor() {
        afterNextRender(() => {
            const observer = new ResizeObserver(() => this.update());

            observer.observe(this.list().nativeElement);

            this.destroyRef.onDestroy(() => observer.disconnect());
        });
    }

    protected update() {
        const element = this.list().nativeElement;
        const width = element.firstElementChild?.clientWidth || 1;
        const steps = Math.round((element.scrollWidth - element.clientWidth) / width);

        this.index.set(Math.round(element.scrollLeft / width));
        this.dots.set(steps > 0 ? Array.from({ length: steps + 1 }, (_, i) => i) : []);
    }

    protected goTo(index: number) {
        const element = this.list().nativeElement;

        element.scrollTo({ left: index * element.firstElementChild!.clientWidth, behavior: 'smooth' });
    }
}
