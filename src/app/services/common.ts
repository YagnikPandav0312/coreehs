import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class Common {

  constructor(public http: HttpClient) {}

  getd3ChartData(): Observable<any> {
    return this.http.get('/json/d3Chart.json');
  }
}
