import { Component, computed, input } from '@angular/core';
import type { Basics, Education, Experience as ExperienceItem, Skill } from './content';
import { Heading } from './heading';
import { Timeline } from './timeline';

@Component({
    selector: 'app-experience',
    imports: [Heading, Timeline],
    templateUrl: './experience.html',
})
export class Experience {
    public readonly basics = input.required<Basics>();

    public readonly education = input.required<Education[]>();

    public readonly experience = input.required<ExperienceItem[]>();

    public readonly skills = input.required<Skill[]>();

    protected readonly educationItems = computed(() => this.education().map(x => ({ ...x, title: x.degree, text: x.school })));

    protected readonly experienceItems = computed(() => this.experience().map(x => ({ ...x, title: x.position, text: x.company })));
}
