/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { FormControl, FormControlDirective, NgControl, Validators } from '@angular/forms';

import { NgControlService } from './ng-control.service';

describe('Forms common utilities', () => {
  describe('NgControlService', function () {
    let service: NgControlService;
    let testControl: FormControl;

    beforeEach(() => {
      testControl = new FormControl(true);
      service = new NgControlService();
    });

    it('provides observable for control changes, passing the control', () => {
      const cb = vi.fn();
      const sub = service.controlsChanges.subscribe(controls => cb(controls[0]));
      expect(cb).not.toHaveBeenCalled();
      service.addControl(testControl as unknown as NgControl);
      expect(cb).toHaveBeenCalledWith(testControl);
      sub.unsubscribe();
    });

    describe('changes', () => {
      function ngControlFor(control: FormControl): NgControl {
        const directive = new FormControlDirective([], [], [], null, null);
        directive.form = control;
        return directive;
      }

      it('changes when a status or touched state changes, not on every value', () => {
        const control = new FormControl('', Validators.required);
        service.addControl(ngControlFor(control));
        const added = service.changes();

        control.setValue('filled');
        const valid = service.changes();
        expect(valid).toBeGreaterThan(added);

        control.setValue('still valid');
        expect(service.changes()).toBe(valid);

        control.markAsTouched();
        control.disable();
        expect(service.changes()).toBe(valid + 2);
      });

      it('catches changes made with emitEvent: false on refresh', () => {
        const control = new FormControl('value');
        service.addControl(ngControlFor(control));
        const before = service.changes();

        control.disable({ emitEvent: false });
        expect(service.changes()).toBe(before);

        service.refresh();
        expect(service.changes()).toBe(before + 1);
      });

      it('follows the new control after emitControlsChange and ignores the previous one', () => {
        const ngControl = ngControlFor(new FormControl('old'));
        service.addControl(ngControl);
        const previous = ngControl.control;

        (ngControl as FormControlDirective).form = new FormControl('new');
        service.emitControlsChange(service.controls);
        const before = service.changes();

        previous.disable();
        expect(service.changes()).toBe(before);

        ngControl.control.disable();
        expect(service.changes()).toBe(before + 1);
      });

      it('stops following controls when destroyed', () => {
        const control = new FormControl('value');
        service.addControl(ngControlFor(control));
        const before = service.changes();

        service.ngOnDestroy();
        control.disable();

        expect(service.changes()).toBe(before);
      });
    });
  });
});
