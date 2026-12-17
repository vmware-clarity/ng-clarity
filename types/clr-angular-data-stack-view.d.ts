/**
 * Generated bundle index. Do not edit.
 */
import * as i0 from "@angular/core";
import { EventEmitter, Type } from "@angular/core";
import * as i9 from "@clr/angular/utils";
import { ClrCommonStringsService, HeadingLevel } from "@clr/angular/utils";
import * as i6 from "@angular/common";
import * as i7 from "@angular/forms";
import * as i8 from "@clr/angular/icon";
export declare class ClrStackView {
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrStackView, never>;
  static ɵcmp: i0.ɵɵComponentDeclaration<ClrStackView, "clr-stack-view", never, {}, {}, never, ["clr-stack-header", "*"], false, never>;
}
export declare class ClrStackHeader {
  stackView: ClrStackView;
  /**
   * Depth of the stack view header starting from 1 for first level
   */
  ariaLevel?: HeadingLevel | null;
  constructor(stackView: ClrStackView);
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrStackHeader, never>;
  static ɵcmp: i0.ɵɵComponentDeclaration<ClrStackHeader, "clr-stack-header", never, {
    "ariaLevel": {
      "alias": "clrStackHeaderLevel";
      "required": false;
    };
  }, {}, never, ["*", ".stack-action"], false, never>;
}
export declare class ClrStackBlock {
  private parent;
  commonStrings: ClrCommonStringsService;
  /**
   * Depth of the stack view starting from 1 for first level
   */
  ariaLevel?: HeadingLevel | null;
  expandedChange: EventEmitter<boolean>;
  focused: boolean;
  uniqueId: string;
  private readonly _expanded;
  private readonly _expandable;
  private readonly changed;
  private readonly changedChildren;
  private readonly _stackBlockTitleOverride;
  private readonly stackLabel;
  constructor(parent: ClrStackBlock, commonStrings: ClrCommonStringsService);
  get expanded(): boolean;
  set expanded(value: boolean);
  get expandable(): boolean;
  set expandable(value: boolean);
  set setChangedValue(value: boolean);
  get getChangedValue(): boolean;
  get onStackLabelFocus(): boolean;
  get stackBlockTitle(): any;
  set stackBlockTitle(value: any);
  get labelledById(): any;
  get caretDirection(): string;
  get role(): string | null;
  get tabIndex(): string | null;
  get ariaExpanded(): string | null;
  addChild(): void;
  toggleExpand(event?: Event): void;
  getStackChildrenId(): string | null;
  protected preventDefaultIfNotInputEvent(event: Event): void;
  /**
   * Adds the child to the changed children when `changed` is true, and removes it otherwise.
   * A collapsed block shows itself as changed while any child is in that set.
   */
  private setChildChanged;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrStackBlock, [{
    optional: true;
    skipSelf: true;
  }, null]>;
  static ɵcmp: i0.ɵɵComponentDeclaration<ClrStackBlock, "clr-stack-block", never, {
    "ariaLevel": {
      "alias": "clrStackViewLevel";
      "required": false;
    };
    "expanded": {
      "alias": "clrSbExpanded";
      "required": false;
    };
    "expandable": {
      "alias": "clrSbExpandable";
      "required": false;
    };
    "setChangedValue": {
      "alias": "clrSbNotifyChange";
      "required": false;
    };
  }, {
    "expandedChange": "clrSbExpandedChange";
  }, ["stackLabel"], ["clr-stack-label", "*", "clr-stack-block"], false, never>;
}
export declare class ClrStackContentInput {
  uniqueId: string;
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrStackContentInput, never>;
  static ɵdir: i0.ɵɵDirectiveDeclaration<ClrStackContentInput, "[clrStackInput]", never, {}, {}, never, never, false, never>;
}
export declare class ClrStackViewCustomTags {
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrStackViewCustomTags, never>;
  static ɵdir: i0.ɵɵDirectiveDeclaration<ClrStackViewCustomTags, "clr-stack-content", never, {}, {}, never, never, false, never>;
}
export declare class ClrStackViewLabel {
  private readonly generatedId;
  private readonly inputId;
  /**
   * The id of the label. A generated id is used when it is not set or empty.
   */
  get id(): string;
  set id(value: string | null | undefined);
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrStackViewLabel, never>;
  static ɵcmp: i0.ɵɵComponentDeclaration<ClrStackViewLabel, "clr-stack-label", never, {
    "id": {
      "alias": "id";
      "required": false;
    };
  }, {}, never, ["*"], false, never>;
}
export declare const CLR_STACK_VIEW_DIRECTIVES: Type<any>[];
export declare class ClrStackViewModule {
  constructor();
  static ɵfac: i0.ɵɵFactoryDeclaration<ClrStackViewModule, never>;
  static ɵmod: i0.ɵɵNgModuleDeclaration<ClrStackViewModule, [typeof ClrStackView, typeof ClrStackHeader, typeof ClrStackBlock, typeof ClrStackContentInput, typeof ClrStackViewLabel, typeof ClrStackViewCustomTags], [typeof i6.CommonModule, typeof i7.FormsModule, typeof i8.ClrIcon, typeof i9.ClrExpandableAnimationModule], [typeof ClrStackView, typeof ClrStackHeader, typeof ClrStackBlock, typeof ClrStackContentInput, typeof ClrStackViewLabel, typeof ClrStackViewCustomTags]>;
  static ɵinj: i0.ɵɵInjectorDeclaration<ClrStackViewModule>;
}