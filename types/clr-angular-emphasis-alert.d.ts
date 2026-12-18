/**
 * Generated bundle index. Do not edit.
 */
import * as i0 from "@angular/core";
import { EventEmitter, OnDestroy, QueryList, Type } from "@angular/core";
import { ClrCommonStringsService } from "@clr/angular/utils";
import * as i6 from "@angular/common";
import * as i7 from "@clr/angular/icon";
import * as i8 from "@clr/angular/popover/dropdown";
import * as i9 from "@clr/angular/progress/spinner";
interface AlertInfoObject {
  shape: string;
  cssClass: string;
  title: string;
}
export type AlertType = 'info' | 'warning' | 'danger' | 'success' | 'neutral' | 'unknown' | 'loading';
export declare const ALERT_TYPES: AlertType[];
declare class AlertIconAndTypesService {
  private commonStrings;
  private defaultIconShape;
  private readonly iconShape;
  private readonly type;
  constructor(commonStrings: ClrCommonStringsService);
  get alertType(): AlertType;
  set alertType(val: AlertType | string);
  get alertIconShape(): string;
  set alertIconShape(val: string);
  get alertIconTitle(): string;
  iconInfoFromType(type: AlertType): AlertInfoObject;
  static ɵfac: i0.ɵɵFactoryDeclaration<AlertIconAndTypesService, never>;
  static ɵprov: i0.ɵɵInjectableDeclaration<any>;
}
declare class MultiAlertService {
  private subscription;
  private allAlerts;
  private _current;
  get current(): number;
  set current(index: number);
  get activeAlerts(): ClrAlert[];
  get currentAlert(): ClrAlert;
  set currentAlert(alert: ClrAlert);
  get count(): number;
  manage(alerts: QueryList<ClrAlert>): void;
  next(): void;
  previous(): void;
  open(): void;
  close(index: number): void;
  destroy(): void;
  static ɵfac: i0.ɵɵFactoryDeclaration<MultiAlertService, never>;
  static ɵprov: i0.ɵɵInjectableDeclaration<any>;
}
export declare class ClrAlert {
  private iconService;
  private multiAlertService;
  private commonStrings;
  _closedChanged: EventEmitter<boolean>;
  private readonly small;
  private readonly isClosable;
  private readonly appLevel;
  private readonly lightweight;
  private readonly closeButtonAriaLabel;
  private readonly isClosed;
  /**
   * In a `clr-alerts` group, every alert except the current one is hidden.
   */
  private readonly isHidden;
  private _origAlertType;
  constructor(iconService: AlertIconAndTypesService, multiAlertService: MultiAlertService, commonStrings: ClrCommonStringsService);
  get isSmall(): boolean;
  set isSmall(value: boolean);
  get closable(): boolean;
  set closable(value: boolean);
  get isAppLevel(): boolean;
  set isAppLevel(value: boolean);
  /**
   * Defaults to the localized `alertCloseButtonAriaLabel` string.
   */
  get clrCloseButtonAriaLabel(): string;
  set clrCloseButtonAriaLabel(value: string);
  get isLightweight(): boolean;
  set isLightweight(val: boolean);
  get alertType(): AlertType;
  set alertType(val: AlertType | string);
  set alertIconShape(value: string);
  set closed(value: boolean);
  get _closed(): boolean;
  set _closed(value: boolean);
  get alertClass(): string;
  get hidden(): boolean;
  set hidden(value: boolean);
  open(): void;
  close(): void;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrAlert, [null, {
    optional: true;
  }, null]>;
  static ɵcmp: i0.ɵɵComponentDeclaration<ClrAlert, "clr-alert", never, {
    "isSmall": {
      "alias": "clrAlertSizeSmall";
      "required": false;
    };
    "closable": {
      "alias": "clrAlertClosable";
      "required": false;
    };
    "isAppLevel": {
      "alias": "clrAlertAppLevel";
      "required": false;
    };
    "clrCloseButtonAriaLabel": {
      "alias": "clrCloseButtonAriaLabel";
      "required": false;
    };
    "isLightweight": {
      "alias": "clrAlertLightweight";
      "required": false;
    };
    "alertType": {
      "alias": "clrAlertType";
      "required": false;
    };
    "alertIconShape": {
      "alias": "clrAlertIcon";
      "required": false;
    };
    "closed": {
      "alias": "clrAlertClosed";
      "required": false;
    };
  }, {
    "_closedChanged": "clrAlertClosedChange";
  }, never, ["*"], false, never>;
}
export declare class ClrAlertItem {
  iconService: AlertIconAndTypesService;
  constructor(iconService: AlertIconAndTypesService);
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrAlertItem, never>;
  static ɵcmp: i0.ɵɵComponentDeclaration<ClrAlertItem, "clr-alert-item", never, {}, {}, never, ["*"], false, never>;
}
/**
 * @remark
 * This directive is used only of selectin alert text.
 */
export declare class ClrAlertText {
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrAlertText, never>;
  static ɵdir: i0.ɵɵDirectiveDeclaration<ClrAlertText, ".alert-text", never, {}, {}, never, never, false, never>;
}
export declare class ClrAlerts implements OnDestroy {
  multiAlertService: MultiAlertService;
  currentAlertChange: EventEmitter<ClrAlert>;
  currentAlertIndexChange: EventEmitter<number>;
  constructor(multiAlertService: MultiAlertService);
  set allAlerts(value: QueryList<ClrAlert>);
  /**
   * Input/Output to support two way binding on current alert index
   */
  set _inputCurrentIndex(index: number);
  get currentAlertIndex(): number;
  set currentAlertIndex(index: number);
  /**
   * Input/Output to support two way binding on current alert instance
   */
  get currentAlert(): ClrAlert;
  set currentAlert(alert: ClrAlert);
  /**
   * The alerts in the group that have not been closed
   */
  get alerts(): ClrAlert[];
  get currentAlertType(): AlertType | '';
  ngOnDestroy(): void;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrAlerts, never>;
  static ɵcmp: i0.ɵɵComponentDeclaration<ClrAlerts, "clr-alerts", never, {
    "_inputCurrentIndex": {
      "alias": "clrCurrentAlertIndex";
      "required": false;
    };
    "currentAlert": {
      "alias": "clrCurrentAlert";
      "required": false;
    };
  }, {
    "currentAlertChange": "clrCurrentAlertChange";
    "currentAlertIndexChange": "clrCurrentAlertIndexChange";
  }, ["allAlerts"], ["clr-alert"], false, never>;
}
export declare class ClrAlertsPager {
  multiAlertService: MultiAlertService;
  commonStrings: ClrCommonStringsService;
  currentAlertChange: EventEmitter<ClrAlert>;
  currentAlertIndexChange: EventEmitter<number>;
  constructor(multiAlertService: MultiAlertService, commonStrings: ClrCommonStringsService);
  /**
   * Input/Output to support two way binding on current alert instance
   */
  get currentAlert(): ClrAlert;
  set currentAlert(alert: ClrAlert);
  /**
   * Input/Output to support two way binding on current alert index
   */
  get currentAlertIndex(): number;
  set currentAlertIndex(index: number);
  protected get previousAlertAriaLabel(): string;
  protected get nextAlertAriaLabel(): string;
  pageUp(): void;
  pageDown(): void;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrAlertsPager, never>;
  static ɵcmp: i0.ɵɵComponentDeclaration<ClrAlertsPager, "clr-alerts-pager", never, {
    "currentAlert": {
      "alias": "clrCurrentAlert";
      "required": false;
    };
    "currentAlertIndex": {
      "alias": "clrCurrentAlertIndex";
      "required": false;
    };
  }, {
    "currentAlertChange": "clrCurrentAlertChange";
    "currentAlertIndexChange": "clrCurrentAlertIndexChange";
  }, never, never, false, never>;
}
export declare const CLR_ALERT_DIRECTIVES: Type<any>[];
export declare class ClrAlertModule {
  constructor();
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrAlertModule, never>;
  static ɵmod: i0.ɵɵNgModuleDeclaration<ClrAlertModule, [typeof ClrAlert, typeof ClrAlertItem, typeof ClrAlerts, typeof ClrAlertsPager, typeof ClrAlertText], [typeof i6.CommonModule, typeof i7.ClrIcon, typeof i8.ClrDropdownModule, typeof i9.ClrSpinnerModule], [typeof ClrAlert, typeof ClrAlertItem, typeof ClrAlerts, typeof ClrAlertsPager, typeof ClrAlertText]>;
  static ɵinj: i0.ɵɵInjectorDeclaration<ClrAlertModule>;
}
export {};