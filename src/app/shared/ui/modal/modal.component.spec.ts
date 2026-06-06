import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component } from '@angular/core';
import { ModalComponent } from './modal.component';

describe('ModalComponent', () => {
  let component: ModalComponent;
  let fixture: ComponentFixture<ModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModalComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('Input/Output functionality', () => {
    it('should create the component', () => {
      expect(component).toBeTruthy();
    });

    it('should not render modal when isOpen is false', () => {
      component.isOpen = false;
      fixture.detectChanges();
      const modalEl = fixture.nativeElement.querySelector('[role="dialog"]');
      expect(modalEl).toBeFalsy();
    });

    it('should render modal when isOpen is true', () => {
      component.isOpen = true;
      fixture.detectChanges();
      const modalEl = fixture.nativeElement.querySelector('[role="dialog"]');
      expect(modalEl).toBeTruthy();
    });

    it('should display the title', () => {
      component.isOpen = true;
      component.title = 'Test Modal Title';
      fixture.detectChanges();
      const titleEl = fixture.nativeElement.querySelector('#modal-title');
      expect(titleEl?.textContent?.trim()).toBe('Test Modal Title');
    });

    it('should emit closeEvent when close() is called', () => {
      spyOn(component.closeEvent, 'emit');
      component.close();
      expect(component.closeEvent.emit).toHaveBeenCalled();
    });

    it('should show footer container when showFooter is true', () => {
      component.isOpen = true;
      component.showFooter = true;
      fixture.detectChanges();
      const footer = fixture.nativeElement.querySelector('.bg-gray-50');
      expect(footer).toBeTruthy();
    });

    it('should hide footer container when showFooter is false', () => {
      component.isOpen = true;
      component.showFooter = false;
      fixture.detectChanges();
      const footer = fixture.nativeElement.querySelector('.bg-gray-50');
      expect(footer).toBeFalsy();
    });

    it('should close when backdrop is clicked', () => {
      spyOn(component, 'close');
      component.isOpen = true;
      fixture.detectChanges();
      const backdrop = fixture.nativeElement.querySelector('.bg-gray-500');
      backdrop?.dispatchEvent(new Event('click'));
      expect(component.close).toHaveBeenCalled();
    });
  });

  describe('getSizeClass', () => {
    it('should return sm:max-w-sm for size "sm"', () => {
      component.size = 'sm';
      expect(component.getSizeClass()).toBe('sm:max-w-sm');
    });

    it('should return sm:max-w-md for size "md"', () => {
      component.size = 'md';
      expect(component.getSizeClass()).toBe('sm:max-w-md');
    });

    it('should return sm:max-w-lg for size "lg"', () => {
      component.size = 'lg';
      expect(component.getSizeClass()).toBe('sm:max-w-lg');
    });

    it('should return sm:max-w-xl for size "xl"', () => {
      component.size = 'xl';
      expect(component.getSizeClass()).toBe('sm:max-w-xl');
    });

    it('should return sm:max-w-2xl for size "2xl"', () => {
      component.size = '2xl';
      expect(component.getSizeClass()).toBe('sm:max-w-2xl');
    });

    it('should return sm:max-w-full for size "full"', () => {
      component.size = 'full';
      expect(component.getSizeClass()).toBe('sm:max-w-full');
    });

    it('should default to sm:max-w-lg for unknown size', () => {
      component.size = 'unknown' as any;
      expect(component.getSizeClass()).toBe('sm:max-w-lg');
    });
  });

  describe('Responsive behavior', () => {
    function getBodyElement(): HTMLElement | null {
      return fixture.nativeElement.querySelector('.max-h-\\[70vh\\]');
    }

    it('should have responsive padding on the modal container (p-2 sm:p-4)', () => {
      component.isOpen = true;
      fixture.detectChanges();
      const container = fixture.nativeElement.querySelector('.items-center.justify-center');
      expect(container).toBeTruthy();
      expect(container.classList.contains('p-2')).toBeTrue();
    });

    it('should have responsive padding on the header inner div (px-4 sm:px-6 py-3 sm:py-4)', () => {
      component.isOpen = true;
      fixture.detectChanges();
      const headerInner = fixture.nativeElement.querySelector('.flex.items-center.justify-between');
      expect(headerInner).toBeTruthy();
      expect(headerInner.classList.contains('px-4')).toBeTrue();
      expect(headerInner.classList.contains('py-3')).toBeTrue();
    });

    it('should have responsive body max-height (max-h-[70vh] sm:max-h-[75vh])', () => {
      component.isOpen = true;
      fixture.detectChanges();
      const body = getBodyElement();
      expect(body).toBeTruthy();
      expect(body?.classList.contains('max-h-[70vh]')).toBeTrue();
      expect(body?.classList.contains('sm:max-h-[75vh]')).toBeTrue();
    });

    it('should have flex-col footer on mobile (flex-col sm:flex-row)', () => {
      component.isOpen = true;
      component.showFooter = true;
      fixture.detectChanges();
      const footer = fixture.nativeElement.querySelector('.bg-gray-50');
      expect(footer).toBeTruthy();
      expect(footer.classList.contains('flex-col')).toBeTrue();
      expect(footer.classList.contains('sm:flex-row')).toBeTrue();
    });

    it('should have responsive padding on body (px-4 sm:px-6 py-4 sm:py-6)', () => {
      component.isOpen = true;
      fixture.detectChanges();
      const body = getBodyElement();
      expect(body?.classList.contains('px-4')).toBeTrue();
      expect(body?.classList.contains('py-4')).toBeTrue();
    });

    it('should have responsive title text sizing (text-base sm:text-xl)', () => {
      component.isOpen = true;
      component.title = 'Title';
      fixture.detectChanges();
      const title = fixture.nativeElement.querySelector('#modal-title');
      expect(title.classList.contains('text-base')).toBeTrue();
      expect(title.classList.contains('sm:text-xl')).toBeTrue();
    });

    it('should have close button with h-6 w-6 svg', () => {
      component.isOpen = true;
      fixture.detectChanges();
      const closeBtn = fixture.nativeElement.querySelector('.text-surface-400');
      expect(closeBtn).toBeTruthy();
      const svg = closeBtn?.querySelector('svg');
      expect(svg?.classList.contains('h-6')).toBeTrue();
      expect(svg?.classList.contains('w-6')).toBeTrue();
    });
  });

  describe('Edge cases', () => {
    it('should handle empty title gracefully', () => {
      component.isOpen = true;
      component.title = '';
      fixture.detectChanges();
      const titleEl = fixture.nativeElement.querySelector('#modal-title');
      expect(titleEl?.textContent?.trim()).toBe('');
    });

    it('should handle long title with truncation class', () => {
      component.isOpen = true;
      component.title = 'A'.repeat(100);
      fixture.detectChanges();
      const titleEl = fixture.nativeElement.querySelector('#modal-title');
      expect(titleEl.classList.contains('truncate')).toBeTrue();
    });
  });
});

// Host component test for content projection
@Component({
  template: `
    <app-modal [isOpen]="true" [title]="'Projection Test'" [showFooter]="true">
      <div class="projected-content">Projected Body</div>
      <div footer>
        <button class="footer-btn">Footer Button</button>
      </div>
    </app-modal>
  `,
  imports: [ModalComponent],
  standalone: true,
})
class HostComponent {}

describe('ModalComponent with content projection', () => {
  let fixture: ComponentFixture<HostComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
  });

  it('should project body content', () => {
    const projected = fixture.nativeElement.querySelector('.projected-content');
    expect(projected).toBeTruthy();
    expect(projected.textContent).toContain('Projected Body');
  });

  it('should project footer content', () => {
    const footerBtn = fixture.nativeElement.querySelector('.footer-btn');
    expect(footerBtn).toBeTruthy();
    expect(footerBtn.textContent).toContain('Footer Button');
  });
});
