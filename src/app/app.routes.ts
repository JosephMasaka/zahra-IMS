import { Routes } from '@angular/router';

//Pages
import { HomeComponent } from './pages/home/home.component';

export const routes: Routes = [
	{
	    path: '',
	    component: HomeComponent, // Default route (landing page)
	},
];
