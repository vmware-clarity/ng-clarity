/**
 * Generated bundle index. Do not edit.
 */
import * as i0 from "@angular/core";
import { ElementRef } from "@angular/core";
import { Type } from "@clr/angular/emphasis/common";
export declare enum ClrLabelColors {
  None = "",
  Info = "info",
  Warning = "warning",
  Danger = "danger",
  Success = "success",
  Gray = "gray",
  Blue = "blue",
  LightBlue = "light-blue",
  Orange = "orange",
  Purple = "purple"
}
export declare class ClrLabel {
  private el;
  color: ClrLabelColors | string;
  clickable: boolean;
  disabled: boolean;
  type: Type | string;
  private readonly _badgeText;
  private readonly _textContent;
  constructor(el: ElementRef<HTMLElement>);
  get badgeText(): string;
  set badgeText(value: string);
  get textContent(): string;
  set textContent(value: string);
  get isSolid(): boolean;
  get colorClass(): string;
  private stopClickIfDisabled;
  private onActivationKeydown;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrLabel, never>;
  static ɵcmp: i0.ɵɵComponentDeclaration<ClrLabel, "clr-label", never, {
    "color": {
      "alias": "clrColor";
      "required": false;
    };
    "clickable": {
      "alias": "clrClickable";
      "required": false;
    };
    "disabled": {
      "alias": "clrDisabled";
      "required": false;
    };
    "type": {
      "alias": "clrType";
      "required": false;
    };
    "badgeText": {
      "alias": "clrBadgeText";
      "required": false;
    };
    "textContent": {
      "alias": "clrText";
      "required": false;
    };
  }, {}, never, ["*"], true, never>;
}