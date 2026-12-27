import { DatePipe } from '@angular/common';
import { Component, computed, input, signal } from '@angular/core';
import { Photo } from './photo';

export interface TimelineItem {
    id: string;
    title: string;
    text: string;
    logo?: string[];
    from: string;
    to?: string;
}

@Component({
    selector: 'app-timeline',
    imports: [DatePipe, Photo],
    templateUrl: './timeline.html',
})
export class Timeline {
    public readonly count = input.required<number>();

    public readonly items = input.required<TimelineItem[]>();

    protected readonly showAll = signal(false);

    protected readonly visibleItems = computed(() => (this.showAll() ? this.items() : this.items().slice(0, this.count())));
}
