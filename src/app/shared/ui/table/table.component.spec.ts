import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { TableComponent, Column } from './table.component';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

describe('TableComponent', () => {
  let component: TableComponent;
  let fixture: ComponentFixture<TableComponent>;

  const mockColumns: Column[] = [
    { key: 'id', label: 'ID', type: 'text' },
    { key: 'name', label: 'Name', type: 'text' },
    { key: 'status', label: 'Status', type: 'badge' },
    { key: 'amount', label: 'Amount', type: 'currency' },
  ];

  const mockData = [
    { id: 1, name: 'Alice', status: 'Active', amount: 1000 },
    { id: 2, name: 'Bob', status: 'Pending', amount: 2000 },
    { id: 3, name: 'Charlie', status: 'Inactive', amount: 3000 },
    { id: 4, name: 'Diana', status: 'Active', amount: 4000 },
    { id: 5, name: 'Eve', status: 'Pending', amount: 5000 },
  ];

  /** Helper to trigger ngOnChanges with fresh references */
  function triggerOnChanges(data?: any[], columns?: Column[]) {
    const changes: any = {};
    if (columns !== undefined) {
      changes['columns'] = {
        currentValue: columns,
        previousValue: [],
        firstChange: true,
        isFirstChange: () => true,
      };
    }
    if (data !== undefined) {
      changes['data'] = {
        currentValue: data,
        previousValue: [],
        firstChange: true,
        isFirstChange: () => true,
      };
    }
    if (Object.keys(changes).length > 0) {
      component.ngOnChanges(changes);
    }
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TableComponent, NoopAnimationsModule],
    }).compileComponents();

    fixture = TestBed.createComponent(TableComponent);
    component = fixture.componentInstance;
    component.columns = mockColumns;
    component.data = mockData;
    triggerOnChanges(mockData, mockColumns);
    fixture.detectChanges();
  });

  describe('Component creation', () => {
    it('should create the component', () => {
      expect(component).toBeTruthy();
    });

    it('should have columns initialized', () => {
      expect(component.columns.length).toBe(4);
    });

    it('should have data loaded', () => {
      expect(component.data.length).toBe(5);
    });

    it('should have displayed columns matching input columns', () => {
      expect(component.displayedColumns.length).toBe(4);
      expect(component.displayedColumns[0]?.key).toBe('id');
      expect(component.displayedColumns[1]?.key).toBe('name');
      expect(component.displayedColumns[2]?.key).toBe('status');
      expect(component.displayedColumns[3]?.key).toBe('amount');
    });
  });

  describe('Column configuration', () => {
    it('should update displayed columns when columns input changes', () => {
      const newColumns: Column[] = [
        { key: 'id', label: 'ID' },
        { key: 'name', label: 'Name' },
      ];
      component.columns = newColumns;
      component.ngOnChanges({
        columns: {
          currentValue: newColumns,
          previousValue: mockColumns,
          firstChange: false,
          isFirstChange: () => false,
        },
      } as any);
      fixture.detectChanges();
      expect(component.displayedColumns.length).toBe(2);
    });

    it('should toggle column visibility off', () => {
      component.fullColumnsList[0].visible = false;
      component.updateDisplayedColumns();
      expect(component.displayedColumns.length).toBe(3);
      expect(component.displayedColumns.find(c => c.key === 'id')).toBeFalsy();
    });

    it('should toggle column visibility back on', () => {
      component.fullColumnsList[0].visible = false;
      component.updateDisplayedColumns();
      expect(component.displayedColumns.length).toBe(3);

      component.fullColumnsList[0].visible = true;
      component.updateDisplayedColumns();
      expect(component.displayedColumns.length).toBe(4);
    });

    it('should track visibility in fullColumnsList', () => {
      component.fullColumnsList[0].visible = false;
      component.updateDisplayedColumns();
      expect(component.fullColumnsList[0].visible).toBeFalse();
    });
  });

  describe('getGridTemplateColumns', () => {
    it('should return 1fr for each displayed column without actions', () => {
      const result = component.getGridTemplateColumns();
      const parts = result.split(' ');
      expect(parts.length).toBe(4);
      expect(parts[0]).toBe('1fr');
    });

    it('should include 140px actions column when actions are provided', () => {
      component.actions = [{ key: 'view', label: 'View' }];
      fixture.detectChanges();
      const result = component.getGridTemplateColumns();
      const parts = result.split(' ');
      expect(parts.length).toBe(5);
      expect(parts[4]).toBe('140px');
    });

    it('should return just 1fr if no columns', () => {
      component.displayedColumns = [];
      fixture.detectChanges();
      const result = component.getGridTemplateColumns();
      expect(result).toBe('1fr');
    });
  });

  describe('Search and filter', () => {
    it('should filter data based on search term', fakeAsync(() => {
      component.searchTerm = 'Alice';
      component.filterData();
      tick(350);
      fixture.detectChanges();
      expect(component.filteredData.length).toBe(1);
      expect(component.filteredData[0].name).toBe('Alice');
    }));

    it('should show all data when search term is empty', fakeAsync(() => {
      component.searchTerm = '';
      component.filterData();
      tick(350);
      fixture.detectChanges();
      expect(component.filteredData.length).toBe(5);
    }));

    it('should return empty array for non-matching search', fakeAsync(() => {
      component.searchTerm = 'NonExistent';
      component.filterData();
      tick(350);
      fixture.detectChanges();
      expect(component.filteredData.length).toBe(0);
    }));
  });

  describe('Sorting', () => {
    it('should sort ascending by default when clicking a column', () => {
      component.sortData('name');
      expect(component.sortColumn).toBe('name');
      expect(component.sortDirection).toBe('asc');
    });

    it('should toggle sort direction on second click', () => {
      component.sortData('name');
      component.sortData('name');
      expect(component.sortDirection).toBe('desc');
    });

    it('should change sort column on different column click', () => {
      component.sortData('name');
      component.sortData('id');
      expect(component.sortColumn).toBe('id');
      expect(component.sortDirection).toBe('asc');
    });
  });

  describe('Pagination', () => {
    it('should start on page 1', () => {
      expect(component.currentPage).toBe(1);
    });

    it('should calculate total pages correctly for small data', () => {
      expect(component.totalPages).toBe(1);
    });

    it('should calculate total pages for larger data', fakeAsync(() => {
      const manyItems = Array.from({ length: 50 }, (_, i) => ({
        id: i,
        name: `Person ${i}`,
        status: 'Active',
        amount: 1000,
      }));
      component.data = manyItems;
      triggerOnChanges(manyItems, component.columns);
      fixture.detectChanges();
      expect(component.totalPages).toBe(3);
    }));

    it('should go to specified page', fakeAsync(() => {
      const manyItems = Array.from({ length: 50 }, (_, i) => ({
        id: i,
        name: `Person ${i}`,
        status: 'Active',
        amount: 1000,
      }));
      component.data = manyItems;
      triggerOnChanges(manyItems, component.columns);
      fixture.detectChanges();
      component.goToPage(2);
      tick(350);
      fixture.detectChanges();
      expect(component.currentPage).toBe(2);
    }));

    it('should not go below page 1', () => {
      component.goToPage(0);
      expect(component.currentPage).toBe(1);
    });

    it('should provide visible page numbers', () => {
      expect(component.visiblePages).toEqual([1]);
    });
  });

  describe('Actions', () => {
    it('should emit action when action is clicked', () => {
      spyOn(component.action, 'emit');
      component.onActionClick('view', mockData[0]);
      expect(component.action.emit).toHaveBeenCalledWith({
        key: 'view',
        row: mockData[0],
      });
    });

    it('should support function-based actions', () => {
      component.actions = (row: any) => [
        { key: 'edit', label: 'Edit' },
        row.status === 'Active' ? { key: 'deactivate', label: 'Deactivate' } : { key: 'activate', label: 'Activate' },
      ];
      fixture.detectChanges();
      const actions = component.getActionsForRow(mockData[0]);
      expect(actions.length).toBe(2);
      expect(actions[1]?.key).toBe('deactivate');
    });

    it('should return empty array when actions is empty array', () => {
      component.actions = [];
      fixture.detectChanges();
      expect(component.getActionsForRow(mockData[0])).toEqual([]);
    });

    it('should detect hasActions for function type', () => {
      component.actions = (row: any) => [];
      fixture.detectChanges();
      expect(component.hasActions).toBeTrue();
    });
  });

  describe('Data helpers', () => {
    it('should get cell value by simple key', () => {
      expect(component.getCellValue(mockData[0], 'name')).toBe('Alice');
    });

    it('should get nested value using dot notation', () => {
      const nested = { user: { profile: { name: 'Nested' } } };
      expect(component.getCellValue(nested, 'user.profile.name')).toBe('Nested');
    });

    it('should return empty string for null row', () => {
      expect(component.getCellValue(null, 'name')).toBe('');
    });

    it('should return empty string for empty key', () => {
      expect(component.getCellValue(mockData[0], '')).toBe('');
    });

    it('should handle missing nested path gracefully', () => {
      expect(component.getCellValue({ a: 1 }, 'a.b.c')).toBeUndefined();
    });
  });

  describe('Badge classes', () => {
    it('should return green badge for Active status', () => {
      const cls = component.getBadgeClass('Active');
      expect(cls).toContain('bg-green-50');
      expect(cls).toContain('text-green-700');
    });

    it('should return amber badge for Pending status', () => {
      const cls = component.getBadgeClass('Pending');
      expect(cls).toContain('text-amber-700');
    });

    it('should return red badge for Inactive status', () => {
      const cls = component.getBadgeClass('Inactive');
      expect(cls).toContain('bg-red-50');
      expect(cls).toContain('text-red-700');
    });

    it('should return default badge for unknown status', () => {
      const cls = component.getBadgeClass('Unknown');
      expect(cls).toContain('bg-surface-50');
    });
  });

  describe('Status color classes', () => {
    it('should return green for active status (text)', () => {
      const cls = component.getStatusColorClass('Active', false);
      expect(cls).toBe('text-green-600');
    });

    it('should return green dot for active status (bg)', () => {
      const cls = component.getStatusColorClass('Active', true);
      expect(cls).toBe('bg-green-500');
    });

    it('should return red for inactive status', () => {
      const cls = component.getStatusColorClass('Inactive', true);
      expect(cls).toBe('bg-red-500');
    });
  });

  describe('Export modal', () => {
    it('should open export modal when confirmExport is called', () => {
      component.confirmExport('pdf');
      expect(component.isExportModalOpen).toBeTrue();
      expect(component.exportType).toBe('pdf');
    });

    it('should close export modal after executeExport', () => {
      component.confirmExport('excel');
      component.executeExport();
      expect(component.isExportModalOpen).toBeFalse();
    });
  });

  describe('Row events', () => {
    it('should emit rowClick on row click', () => {
      spyOn(component.rowClick, 'emit');
      component.onRowClick(mockData[0]);
      expect(component.rowClick.emit).toHaveBeenCalledWith(mockData[0]);
    });
  });

  describe('Config dropdown', () => {
    it('should toggle config dropdown open', () => {
      component.toggleConfig(new MouseEvent('click'));
      expect(component.isConfigOpen).toBeTrue();
    });

    it('should close config dropdown on document click', () => {
      component.isConfigOpen = true;
      component.onDocumentClick();
      expect(component.isConfigOpen).toBeFalse();
    });
  });

  describe('Edge cases', () => {
    it('should handle empty data gracefully', fakeAsync(() => {
      component.data = [];
      triggerOnChanges([], component.columns);
      tick(350);
      fixture.detectChanges();
      expect(component.filteredData.length).toBe(0);
    }));

    it('should handle empty columns gracefully', () => {
      component.columns = [];
      component.ngOnChanges({
        columns: {
          currentValue: [],
          previousValue: mockColumns,
          firstChange: false,
          isFirstChange: () => false,
        },
      } as any);
      fixture.detectChanges();
      expect(component.displayedColumns.length).toBe(0);
    });
  });
});
