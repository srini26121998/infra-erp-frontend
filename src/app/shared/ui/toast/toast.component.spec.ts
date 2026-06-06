import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ToastComponent } from './toast.component';
import { ToastService, Toast } from './toast.service';

describe('ToastComponent', () => {
  let component: ToastComponent;
  let fixture: ComponentFixture<ToastComponent>;
  let toastService: ToastService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ToastComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ToastComponent);
    component = fixture.componentInstance;
    toastService = TestBed.inject(ToastService);
    fixture.detectChanges();
  });

  afterEach(() => {
    toastService.toasts.set([]);
  });

  describe('Component creation', () => {
    it('should create the component', () => {
      expect(component).toBeTruthy();
    });

    it('should have access to ToastService', () => {
      expect(component.toastService).toBeTruthy();
    });
  });

  describe('Toast rendering', () => {
    it('should not display any toasts when the list is empty', () => {
      fixture.detectChanges();
      expect(toastService.toasts().length).toBe(0);
    });

    it('should render a toast when added', () => {
      toastService.show('Test message', 'success');
      fixture.detectChanges();
      const toastItems = fixture.nativeElement.querySelectorAll('.group');
      expect(toastItems.length).toBe(1);
    });

    it('should render multiple toasts', () => {
      toastService.show('Message 1', 'success');
      toastService.show('Message 2', 'error');
      toastService.show('Message 3', 'info');
      fixture.detectChanges();
      const toastItems = fixture.nativeElement.querySelectorAll('.group');
      expect(toastItems.length).toBe(3);
    });

    it('should render the toast message text', () => {
      toastService.show('Hello World', 'info');
      fixture.detectChanges();
      const messageEl = fixture.nativeElement.querySelector('.leading-relaxed');
      expect(messageEl?.textContent?.trim()).toBe('Hello World');
    });

    it('should render the toast type as lowercase label from template', () => {
      toastService.show('Test', 'success');
      fixture.detectChanges();
      const typeEl = fixture.nativeElement.querySelector('.font-medium.text-surface-900');
      // Template uses {{toast.type}} which renders lowercase 'success'
      expect(typeEl?.textContent?.trim()).toBe('success');
    });
  });

  describe('Toast type-specific styling', () => {
    it('should have green left border for success toasts', () => {
      toastService.show('Success!', 'success');
      fixture.detectChanges();
      const toastEl = fixture.nativeElement.querySelector('.group');
      expect(toastEl.classList.contains('border-l-green-500')).toBeTrue();
    });

    it('should have red left border for error toasts', () => {
      toastService.show('Error!', 'error');
      fixture.detectChanges();
      const toastEl = fixture.nativeElement.querySelector('.group');
      expect(toastEl.classList.contains('border-l-red-500')).toBeTrue();
    });

    it('should have blue left border for info toasts', () => {
      toastService.show('Info!', 'info');
      fixture.detectChanges();
      const toastEl = fixture.nativeElement.querySelector('.group');
      expect(toastEl.classList.contains('border-l-blue-500')).toBeTrue();
    });

    it('should show checkmark icon for success type', () => {
      toastService.show('Done', 'success');
      fixture.detectChanges();
      const checkIcon = fixture.nativeElement.querySelector('[d="M5 13l4 4L19 7"]');
      expect(checkIcon).toBeTruthy();
    });

    it('should show X icon for error type', () => {
      toastService.show('Failed', 'error');
      fixture.detectChanges();
      const xIcon = fixture.nativeElement.querySelector('[d="M6 18L18 6M6 6l12 12"]');
      expect(xIcon).toBeTruthy();
    });

    it('should show info circle icon for info type', () => {
      toastService.show('Info msg', 'info');
      fixture.detectChanges();
      const infoIcon = fixture.nativeElement.querySelector('[d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"]');
      expect(infoIcon).toBeTruthy();
    });
  });

  describe('Toast removal', () => {
    it('should remove a toast when the close button is clicked', () => {
      toastService.show('Removable', 'info');
      fixture.detectChanges();
      expect(toastService.toasts().length).toBe(1);

      const closeBtn = fixture.nativeElement.querySelector('button');
      closeBtn?.click();
      fixture.detectChanges();
      expect(toastService.toasts().length).toBe(0);
    });

    it('should call toastService.remove with the correct id', () => {
      spyOn(toastService, 'remove').and.callThrough();
      toastService.show('Test', 'info');
      fixture.detectChanges();
      const id = toastService.toasts()[0].id;

      const closeBtn = fixture.nativeElement.querySelector('button');
      closeBtn?.click();
      expect(toastService.remove).toHaveBeenCalledWith(id);
    });
  });

  describe('Responsive behavior', () => {
    it('should have responsive width classes (w-[calc(100%-2rem)] sm:max-w-md)', () => {
      toastService.show('Test', 'info');
      fixture.detectChanges();
      const container = fixture.nativeElement.querySelector('.fixed');
      expect(container.classList.contains('w-[calc(100%-2rem)]')).toBeTrue();
      expect(container.classList.contains('sm:max-w-md')).toBeTrue();
    });

    it('should have responsive positioning (top-4 right-4)', () => {
      toastService.show('Test', 'info');
      fixture.detectChanges();
      const container = fixture.nativeElement.querySelector('.fixed');
      expect(container.classList.contains('top-4')).toBeTrue();
      expect(container.classList.contains('right-4')).toBeTrue();
    });

    it('should have responsive gap between toasts (gap-3 sm:gap-4)', () => {
      toastService.show('Test', 'info');
      fixture.detectChanges();
      const container = fixture.nativeElement.querySelector('.fixed');
      expect(container.classList.contains('gap-3')).toBeTrue();
      expect(container.classList.contains('sm:gap-4')).toBeTrue();
    });

    it('should render icon in a responsive size container (size-10)', () => {
      toastService.show('Test', 'success');
      fixture.detectChanges();
      const iconContainer = fixture.nativeElement.querySelector('.shrink-0');
      expect(iconContainer.classList.contains('size-10')).toBeTrue();
    });
  });

  describe('Edge cases', () => {
    it('should handle very long messages without breaking layout', () => {
      const longMsg = 'A'.repeat(500);
      toastService.show(longMsg, 'info');
      fixture.detectChanges();
      const messageEl = fixture.nativeElement.querySelector('.leading-relaxed');
      expect(messageEl?.textContent?.trim()).toBe(longMsg);
    });

    it('should handle special characters in messages', () => {
      toastService.show('Hello <World> & "Everyone"', 'info');
      fixture.detectChanges();
      const messageEl = fixture.nativeElement.querySelector('.leading-relaxed');
      // Angular escapes HTML in text interpolation, so literal text is used
      expect(messageEl?.textContent).toContain('<World>');
    });
  });
});
