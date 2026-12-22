import { Component } from '@angular/core';
import {RouterLink} from '@angular/router';
import {MatCardModule} from '@angular/material/card';
import {MatButtonModule} from '@angular/material/button';

@Component({
  imports: [MatCardModule, MatButtonModule, RouterLink],
  selector: 'app-sucesso',
  styleUrl: './sucesso.css',
  templateUrl: './sucesso.html',
})
export class Sucesso {}
