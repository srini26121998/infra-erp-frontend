import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component } from '@angular/core';
import { StepperComponent, Step } from './stepper.component';

describe('StepperComponent', () => {
  let component: StepperComponent;
  let fixture: ComponentFixture<StepperComponent>;

  /** Create a fresh copy of mock steps to avoid test isolation issues from mutations */
  function getFreshMockSteps(): Step[] {
    return [
      { label: 'Details', description: 'Basic Info', isValid: true },
      { label: 'Address', description: 'Location', isValid: false },
      { label: 'Review', description: 'Final Check', isValid: true },
    ];
  }

  function mockNavigateToStep(index: number) {
    component.steps.forEach((s, i) => {
      if (i < index) s.isValid = true;
    });
    component.onStepClick(index);
    fixture.detectChanges();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StepperComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(StepperComponent);
    component = fixture.componentInstance;
    component.steps = getFreshMockSteps();
    fixture.detectChanges();
  });

  describe('Component creation', () => {
    it('should create the component', () => {
      expect(component).toBeTruthy();
    });

    it('should render all step labels', () => {
      const stepLabels = fixture.nativeElement.querySelectorAll('[class*="uppercase"][class*="tracking-wide"]');
      // Should find at least the step labels
      expect(stepLabels.length).toBeGreaterThanOrEqual(3);
      const allText = Array.from(stepLabels).map((el: any) => el.textContent?.trim()).join(' ');
      expect(allText).toContain('Details');
      expect(allText).toContain('Address');
      expect(allText).toContain('Review');
    });
  });

  describe('Step navigation', () => {
    it('should start with activeIndex 0 by default', () => {
      expect(component.activeIndex).toBe(0);
    });

    it('should increment activeIndex when onNext is called', () => {
      component.onNext();
      expect(component.activeIndex).toBe(1);
    });

    it('should decrement activeIndex when onPrev is called', () => {
      component.activeIndex = 2;
      component.onPrev();
      expect(component.activeIndex).toBe(1);
    });

    it('should not go below 0 on prev', () => {
      component.onPrev();
      expect(component.activeIndex).toBe(0);
    });

    it('should not go beyond last step on next', () => {
      component.activeIndex = 2;
      component.onNext();
      expect(component.activeIndex).toBe(2);
    });

    it('should emit activeIndexChange when onNext is called', () => {
      spyOn(component.activeIndexChange, 'emit');
      component.onNext();
      expect(component.activeIndexChange.emit).toHaveBeenCalledWith(1);
    });

    it('should emit activeIndexChange when onPrev is called', () => {
      component.activeIndex = 2;
      spyOn(component.activeIndexChange, 'emit');
      component.onPrev();
      expect(component.activeIndexChange.emit).toHaveBeenCalledWith(1);
    });

    it('should emit complete when onComplete is called', () => {
      spyOn(component.complete, 'emit');
      component.onComplete();
      expect(component.complete.emit).toHaveBeenCalled();
    });
  });

  describe('Step click navigation', () => {
    it('should navigate to an enabled step when clicked', () => {
      // Make steps 0 and 1 valid so step 2 is enabled
      component.steps[0].isValid = true;
      component.steps[1].isValid = true;
      component.onStepClick(2);
      expect(component.activeIndex).toBe(2);
    });

    it('should navigate to step 0 regardless of validity', () => {
      component.steps[0].isValid = false;
      component.onStepClick(0);
      expect(component.activeIndex).toBe(0);
    });

    it('should navigate to step 1 when step 0 is valid', () => {
      component.steps[0].isValid = true;
      component.onStepClick(1);
      expect(component.activeIndex).toBe(1);
    });

    it('should not navigate to step 2 when step 1 is invalid', () => {
      component.steps[0].isValid = true;
      component.steps[1].isValid = false;
      component.onStepClick(2);
      expect(component.activeIndex).not.toBe(2);
    });

    it('should navigate to step 2 when all previous steps are valid', () => {
      component.steps[0].isValid = true;
      component.steps[1].isValid = true;
      expect(component.isStepEnabled(2)).toBeTrue();
    });
  });

  describe('isStepEnabled', () => {
    it('should return true for index 0', () => {
      expect(component.isStepEnabled(0)).toBeTrue();
    });

    it('should return false if previous step is invalid', () => {
      // Step 0 is valid, so step 1 is enabled. Step 1 is invalid, so step 2 is NOT enabled.
      expect(component.isStepEnabled(2)).toBeFalse();
    });

    it('should return true if previous step is valid', () => {
      component.steps[0].isValid = true;
      expect(component.isStepEnabled(1)).toBeTrue();
    });
  });

  describe('Navigation buttons', () => {
    it('should show navigation buttons by default', () => {
      const prevBtn = fixture.nativeElement.querySelector('button');
      expect(prevBtn).toBeTruthy();
    });

    it('should show "Next Step" button when not on last step', () => {
      const allButtons = fixture.nativeElement.querySelectorAll('button');
      const nextBtns = Array.from(allButtons).filter((btn: any) => btn.textContent?.trim().includes('Next Step'));
      expect(nextBtns.length).toBe(1);
    });

    it('should show "Finish & Save" button on last step', () => {
      component.activeIndex = 2;
      fixture.detectChanges();
      const allButtons = fixture.nativeElement.querySelectorAll('button');
      const finishBtns = Array.from(allButtons).filter((btn: any) => btn.textContent?.trim().includes('Finish & Save'));
      expect(finishBtns.length).toBe(1);
    });

    it('should hide navigation buttons when showButtons is false', () => {
      component.showButtons = false;
      fixture.detectChanges();
      const allButtons = fixture.nativeElement.querySelectorAll('button');
      // Step indicators are div elements, not buttons. No nav buttons rendered.
      expect(allButtons.length).toBe(0);
    });
  });

  describe('Step styling', () => {
    it('should apply active styling to the current step', () => {
      const stepCircles = fixture.nativeElement.querySelectorAll('.size-8.rounded-lg');
      expect(stepCircles[0]?.classList.contains('bg-primary-600')).toBeTrue();
    });

    it('should apply completed styling (checkmark) to completed steps', () => {
      component.activeIndex = 2;
      component.steps[0].isValid = true;
      component.steps[1].isValid = true;
      fixture.detectChanges();
      // Step 0 and 1 should be completed (checkmark icon)
      const checkIcon = fixture.nativeElement.querySelector('[d="M5 13l4 4L19 7"]');
      expect(checkIcon).toBeTruthy();
    });
  });

  describe('Responsive behavior', () => {
    it('should have responsive min-width on step items (min-w-[80px] sm:min-w-[120px])', () => {
      // Use getElementsByClassName to avoid CSS selector escaping issues with brackets
      const stepItems: HTMLCollectionOf<Element> = fixture.nativeElement.getElementsByClassName('min-w-[80px]');
      expect(stepItems.length).toBe(3);
      for (let i = 0; i < stepItems.length; i++) {
        expect(stepItems[i].classList.contains('sm:min-w-[120px]')).toBeTrue();
      }
    });

    it('should have overflow-x-auto on stepper header', () => {
      const header = fixture.nativeElement.querySelector('.overflow-x-auto');
      expect(header).toBeTruthy();
    });

    it('should have responsive padding (p-3 sm:p-4) on stepper header', () => {
      const header = fixture.nativeElement.querySelector('.rounded-xl.border');
      expect(header.classList.contains('p-3')).toBeTrue();
      expect(header.classList.contains('sm:p-4')).toBeTrue();
    });

    it('should have hidden description on mobile (hidden md:block)', () => {
      // Descriptions are <span> elements with classes hidden, md:block, and text-[9px]
      const descriptions = fixture.nativeElement.querySelectorAll('[class*="text-surface-400"][class*="font-medium"]');
      expect(descriptions.length).toBe(3);
      descriptions.forEach((desc: Element) => {
        expect(desc.classList.contains('hidden')).toBeTrue();
        expect(desc.classList.contains('md:block')).toBeTrue();
      });
    });

    it('should have responsive content padding (p-3 md:p-4)', () => {
      const contents = fixture.nativeElement.querySelectorAll('.p-3');
      // Find the one with md:p-4 (the content area)
      const contentWithMd = Array.from(contents).find((el: any) => el.classList.contains('md:p-4'));
      expect(contentWithMd).toBeTruthy();
    });
  });

  describe('Edge cases', () => {
    it('should handle empty steps array', () => {
      component.steps = [];
      fixture.detectChanges();
      const stepCircles = fixture.nativeElement.querySelectorAll('.size-8.rounded-lg');
      expect(stepCircles.length).toBe(0);
    });

    it('should handle single step', () => {
      component.steps = [{ label: 'Only Step', isValid: true }];
      fixture.detectChanges();
      const stepCircles = fixture.nativeElement.querySelectorAll('.size-8.rounded-lg');
      expect(stepCircles.length).toBe(1);
    });

    it('should handle undefined description gracefully', () => {
      component.steps = [{ label: 'No Desc', isValid: true }];
      fixture.detectChanges();
      const stepCircle = fixture.nativeElement.querySelector('.size-8');
      expect(stepCircle).toBeTruthy();
    });

    it('should render step icons when provided', () => {
      component.steps = [{ label: 'With Icon', icon: 'star', isValid: true }];
      fixture.detectChanges();
      const stepCircles = fixture.nativeElement.querySelectorAll('.size-8.rounded-lg');
      expect(stepCircles.length).toBe(1);
    });
  });
});

// Host component test for content projection
@Component({
  template: `
    <app-stepper [steps]="steps" [activeIndex]="activeIndex" (activeIndexChange)="onChange($event)">
      <div class="stepper-content">Step Content Here</div>
    </app-stepper>
  `,
  imports: [StepperComponent],
  standalone: true,
})
class HostComponent {
  steps: Step[] = [
    { label: 'Step 1', isValid: true },
    { label: 'Step 2', isValid: true },
  ];
  activeIndex = 0;
  onChange(index: number) {
    this.activeIndex = index;
  }
}

describe('StepperComponent with content projection', () => {
  let fixture: ComponentFixture<HostComponent>;
  let hostComponent: HostComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(HostComponent);
    hostComponent = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should project content into stepper body', () => {
    const content = fixture.nativeElement.querySelector('.stepper-content');
    expect(content).toBeTruthy();
    expect(content.textContent).toContain('Step Content Here');
  });

  it('should navigate forward and back', () => {
    const nextBtn = fixture.nativeElement.querySelector('[class*="px-8"]');
    nextBtn?.click();
    fixture.detectChanges();
    expect(hostComponent.activeIndex).toBe(1);
  });
});
