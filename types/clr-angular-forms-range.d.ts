/**
 * Generated bundle index. Do not edit.
 */
import * as i0 from "@angular/core";
import { AfterContentChecked, ElementRef, Injector, Renderer2, ViewContainerRef } from "@angular/core";
import { NgControl } from "@angular/forms";
import * as i4 from "@clr/angular/forms/common";
import { ClrAbstractContainer, ControlClassService, LayoutService, NgControlService, WrappedFormControl } from "@clr/angular/forms/common";
import * as i3 from "@angular/common";
import * as i5 from "@clr/angular/utils";
import * as i6 from "@clr/angular/icon";
export declare class ClrRangeContainer extends ClrAbstractContainer implements AfterContentChecked {
  private readonly progress;
  private readonly bounds;
  private readonly trackWidth;
  private readonly value;
  private readonly input;
  private readonly inBrowser;
  constructor(layoutService: LayoutService, controlClassService: ControlClassService, ngControlService: NgControlService);
  get hasProgress(): boolean;
  set hasProgress(val: boolean);
  ngAfterContentChecked(): void;
  getRangeProgressFillWidth(): string;
  /** Width in pixels of the progress fill. Without a value the thumb sits in the middle. */
  private fillWidth;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrRangeContainer, [{
    optional: true;
  }, null, null]>;
  static ɵcmp: i0.ɵɵComponentDeclaration<ClrRangeContainer, "clr-range-container", never, {
    "hasProgress": {
      "alias": "clrRangeHasProgress";
      "required": false;
    };
  }, {}, ["input"], ["label", "[clrRange]", "clr-control-helper", "clr-control-error", "clr-control-success"], false, never>;
}
export declare class ClrRange extends WrappedFormControl<ClrRangeContainer> {
  constructor(vcr: ViewContainerRef, injector: Injector, control: NgControl, renderer: Renderer2, el: ElementRef<HTMLInputElement>);
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrRange, [null, null, {
    optional: true;
    self: true;
  }, null, null]>;
  static ɵdir: i0.ɵɵDirectiveDeclaration<ClrRange, "[clrRange]", never, {}, {}, never, never, false, never>;
}
export declare class ClrRangeModule {
  constructor();
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrRangeModule, never>;
  static ɵmod: i0.ɵɵNgModuleDeclaration<ClrRangeModule, [typeof ClrRange, typeof ClrRangeContainer], [typeof i3.CommonModule, typeof i4.ClrCommonFormsModule, typeof i5.ClrHostWrappingModule, typeof i6.ClrIcon], [typeof i4.ClrCommonFormsModule, typeof ClrRange, typeof ClrRangeContainer]>;
  static ɵinj: i0.ɵɵInjectorDeclaration<ClrRangeModule>;
}