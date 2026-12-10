/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { computed } from '@angular/core';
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

    describe('controls signal', () => {
      function ngControlFor(control: FormControl): NgControl {
        const directive = new FormControlDirective([], [], [], null, undefined);
        directive.form = control;
        return directive;
      }

      it('notifies readers when a status or touched state changes', () => {
        const control = new FormControl('', Validators.required);
        service.addControl(ngControlFor(control));
        const controls = computed(() => service.controls);
        const added = controls();

        control.setValue('filled');
        const valid = controls();
        expect(valid).not.toBe(added);

        control.markAsTouched();
        expect(controls()).not.toBe(valid);
      });

      it('follows the new control after emitControlsChange and ignores the previous one', () => {
        const ngControl = ngControlFor(new FormControl('old'));
        service.addControl(ngControl);
        const previous = ngControl.control;

        (ngControl as FormControlDirective).form = new FormControl('new');
        service.emitControlsChange(service.controls);
        const controls = computed(() => service.controls);
        const before = controls();

        previous!.disable();
        expect(controls()).toBe(before);

        ngControl.control!.disable();
        expect(controls()).not.toBe(before);
      });

      it('stops following controls when destroyed', () => {
        const control = new FormControl('value');
        service.addControl(ngControlFor(control));
        const controls = computed(() => service.controls);
        const before = controls();

        service.ngOnDestroy();
        control.disable();

        expect(controls()).toBe(before);
      });
    });
  });
});
