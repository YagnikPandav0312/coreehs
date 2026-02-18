import { Component, ElementRef, ViewChild } from '@angular/core';
import * as d3 from 'd3';
import { Common } from '../../services/common';
import { node, TreeResponse } from '../../model/d2Chart';

@Component({
  selector: 'app-d3-chart',
  imports: [],
  templateUrl: './d3-chart.html',
  styleUrl: './d3-chart.scss',
})
export class D3Chart {

  private data: node = {} as node;
  
  @ViewChild('chart', { static: true }) chartContainer!: ElementRef;

  constructor(public common: Common) {}

  ngOnInit(): void {
    this.common.getd3ChartData().subscribe({
      next: (data: TreeResponse) => {
        this.data = data as unknown as node;
        this.createTree();
      },
      error: (err) => {
        console.error('Error loading chart data:', err);
      },
    });
  }

  createTree() {
    const element = this.chartContainer.nativeElement;
    const width = 900;
    const height = 500;

    d3.select(element).selectAll('*').remove();

    const svg = d3
      .select(element)
      .append('svg')
      .attr('width', width)
      .attr('height', height)
      .append('g')
      .attr('transform', 'translate(100,50)');

    // IMPORTANT: map childrens
    const root = d3.hierarchy(this.data, (d: any) => d.childrens);

    const treeLayout = d3.tree<any>().size([height - 100, width - 300]);

    treeLayout(root);

    // Links
    svg
      .selectAll('.link')
      .data(root.links())
      .enter()
      .append('path')
      .attr('fill', 'none')
      .attr('stroke', '#999')
      .attr('stroke-width', 1.5)
      .attr(
        'd',
        d3
          .linkHorizontal<any, any>()
          .x((d) => d.y)
          .y((d) => d.x),
      );

    // Nodes
    const node = svg
      .selectAll('.node')
      .data(root.descendants())
      .enter()
      .append('g')
      .attr('transform', (d) => `translate(${d.y},${d.x})`);

    node.append('circle').attr('r', 8).attr('fill', '#007bff');

    node
      .append('text')
      .attr('dy', 4)
      .attr('x', 15)
      .text((d: any) => d.data.label)

      .style('font-size', '14px');
  }
}
