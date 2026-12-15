/**
 * Generated bundle index. Do not edit.
 */
import * as i0 from "@angular/core";
import { Type } from "@angular/core";
import * as i2 from "@angular/common";
export declare class ClrProgressBar {
  max: number | string;
  displayval?: string | null;
  color?: string | null;
  value: number | string;
  externalId: string | null;
  private _ID;
  private _labeled;
  private _fade;
  private _loop;
  private _compact;
  get id(): string | undefined;
  set id(value: string);
  get progressClass(): boolean;
  set clrCompact(value: boolean | string);
  get compactClass(): boolean;
  set clrLabeled(value: boolean | string);
  get labeledClass(): boolean;
  set clrFade(value: boolean | string);
  get fadeClass(): boolean;
  set clrLoop(value: boolean | string);
  get loopClass(): boolean;
  get warningClass(): boolean;
  get successClass(): boolean;
  get dangerClass(): boolean;
  /**
   * Make sure that we always will have something that is readable
   * for the screen reader
   */
  get displayValue(): string;
  /**
   * Display optional text only when labeled is eneabled
   */
  displayStringValue(): boolean;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrProgressBar, never>;
  static ɵcmp: i0.ɵɵComponentDeclaration<ClrProgressBar, "clr-progress-bar", never, {
    "max": {
      "alias": "clrMax";
      "required": false;
    };
    "displayval": {
      "alias": "clrDisplayval";
      "required": false;
    };
    "color": {
      "alias": "clrColor";
      "required": false;
    };
    "value": {
      "alias": "clrValue";
      "required": false;
    };
    "id": {
      "alias": "id";
      "required": false;
    };
    "clrCompact": {
      "alias": "clrCompact";
      "required": false;
    };
    "clrLabeled": {
      "alias": "clrLabeled";
      "required": false;
    };
    "clrFade": {
      "alias": "clrFade";
      "required": false;
    };
    "clrLoop": {
      "alias": "clrLoop";
      "required": false;
    };
  }, {}, never, never, false, never>;
}
export declare const CLR_PROGRESS_BAR_DIRECTIVES: Type<any>[];
export declare class ClrProgressBarModule {
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrProgressBarModule, never>;
  static ɵmod: i0.ɵɵNgModuleDeclaration<ClrProgressBarModule, [typeof ClrProgressBar], [typeof i2.CommonModule], [typeof ClrProgressBar]>;
  static ɵinj: i0.ɵɵInjectorDeclaration<ClrProgressBarModule>;
}