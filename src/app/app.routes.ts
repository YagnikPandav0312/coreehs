import { Routes } from '@angular/router';
import { Layout } from './layout/layout';
import { MultiStep } from './component/multi-step/multi-step';
import { D3Chart } from './component/d3-chart/d3-chart';
import { PageNotFound } from './component/page-not-found/page-not-found';

export const routes: Routes = [
  {
    path: '',
    component: Layout,
    children: [
      { path: 'multi-step', component: MultiStep },
      { path: 'd3-chart', component: D3Chart },
      { path: '', redirectTo: 'd3-chart', pathMatch: 'full' },
      { path: '**', component: PageNotFound },
    ],
  },
];
