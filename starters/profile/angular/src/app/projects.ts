import { Component, input } from '@angular/core';
import type { Project } from './content';
import { Heading } from './heading';
import { Photo } from './photo';
import { Slider } from './slider';

@Component({
    selector: 'app-projects',
    imports: [Heading, Photo, Slider],
    templateUrl: './projects.html',
})
export class Projects {
    public readonly projects = input.required<Project[]>();
}
