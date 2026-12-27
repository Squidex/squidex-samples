import { Component } from '@angular/core';

@Component({
    selector: 'app-heading',
    template: `
        <h2 class="scroll-rise font-display text-[31px]/9 uppercase"><ng-content /></h2>

        <div
            class="mt-5 flex items-center justify-center font-title text-[15px]/8 text-accent empty:hidden md:absolute md:right-0 md:bottom-0.5 md:mt-0"
        >
            <ng-content select="a" />
        </div>
    `,
    host: {
        class: 'relative block pt-[100px] text-center before:absolute before:top-0 before:left-1/2 before:h-[71px] before:w-0.5 before:-translate-x-1/2 before:origin-top before:bg-accent before:scroll-line',
    },
})
export class Heading {}
