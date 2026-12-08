import { Component } from '@angular/core';
import { ProjectList } from './project/feature/components/project-list/project-list';
import { AppHeader } from './shared/components/app-header/app-header';

@Component({
  imports: [AppHeader, ProjectList],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {}
