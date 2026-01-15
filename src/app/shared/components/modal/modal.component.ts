// src/app/shared/components/modal/modal.component.ts
import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModalService } from '../../../core/services/modal/modal.service';

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './modal.component.html',
  styleUrls: ['./modal.component.scss']
})
export class ModalComponent {
  @Input() title = 'Modal';
  isOpen = false;
  data: any;

  constructor(private modalService: ModalService) {
    this.modalService.modalState$.subscribe((state) => {
      this.isOpen = state.isOpen;
      this.data = state.data;
    });
  }

  close() {
    this.modalService.close();
  }
}
