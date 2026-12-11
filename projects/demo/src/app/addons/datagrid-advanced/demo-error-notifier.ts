/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { Injectable } from '@angular/core';
import { ErrorNotifiable } from '@clr/addons/datagrid';

/** Shows the errors the demo datagrids can't recover from, such as a failed export, in the console. */
@Injectable()
export class DemoErrorNotifier implements ErrorNotifiable {
  notifyError(title: string, message: string): void {
    console.error(`${title}: ${message}`);
  }
}
