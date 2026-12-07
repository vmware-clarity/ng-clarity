/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import Ajv from 'ajv/dist/2020';

import { ClrMutationService } from './mutation-engine.service';
import { ClrMutationOperation, ClrNavigateOperation, ClrSetValueOperation } from './mutation.interface';
import { CLR_MUTATION_OPERATIONS_SCHEMA } from './schema';
import { validate as generatedValidator } from '../schemas/mutation-operations.validator';

/** Every key of `T`, so the compiler fails when the interface gains one the list misses. */
type Keys<T> = { [K in keyof Required<T>]: true };

describe('CLR_MUTATION_OPERATIONS_SCHEMA', () => {
  // A default Ajv, as a backend would create it: unknown formats or keywords would throw here.
  const validate = new Ajv().compile(CLR_MUTATION_OPERATIONS_SCHEMA);
  const valid: ClrMutationOperation[] = [
    { operation: 'setValue', ref: 'e1', value: 'Ada' },
    { operation: 'setValue', ref: 'e2', value: null },
    { operation: 'navigate', path: 'hosts/:id', params: { id: '42' }, queryParams: { tab: 'logs' } },
  ];
  const invalid = [
    [{ operation: 'setValue', ref: 'e1' }],
    [{ operation: 'clear', ref: 'e2' }],
    [{ operation: 'navigate', path: 'hosts/:id', params: { id: 42 } }],
    [{ operation: 'submit', ref: 'e3' }],
  ];

  it('validates with the generated validator exactly as with Ajv itself', () => {
    expect(validate(valid)).toBe(true);
    expect(generatedValidator(valid)).toBe(true);
    for (const operations of invalid) {
      expect(validate(operations)).toBe(false);
      expect(generatedValidator(operations)).toBe(false);
    }
  });

  it('lists the same fields as the operation types', () => {
    const fields: [Keys<ClrSetValueOperation>, Keys<ClrNavigateOperation>] = [
      { operation: true, ref: true, value: true },
      { operation: true, path: true, params: true, queryParams: true },
    ];
    const schema = CLR_MUTATION_OPERATIONS_SCHEMA as unknown as { items: { oneOf: { properties: object }[] } };

    schema.items.oneOf.forEach((branch, index) => {
      expect(Object.keys(branch.properties).sort()).toEqual(Object.keys(fields[index]).sort());
    });
  });

  it('fits a tool definition, holding no reference to resolve', () => {
    expect(JSON.stringify(CLR_MUTATION_OPERATIONS_SCHEMA)).not.toContain('$ref');
  });
});

describe('ClrMutationService, taking only what matches the schema', () => {
  let engine: ClrMutationService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([])],
    });
    engine = TestBed.inject(ClrMutationService);
  });

  it('refuses an operation with a property the schema does not have, naming it', async () => {
    const report = await engine.apply([{ operation: 'setValue', ref: 'e1', value: '', extra: true } as never]);

    expect(report[0]).toEqual(
      expect.objectContaining({
        refused: 'unsupported',
        detail:
          'The setValue operation does not match CLR_MUTATION_OPERATIONS_SCHEMA: setValue must NOT have additional properties (extra).',
      })
    );
  });

  it('refuses a value of the wrong type, naming its field', async () => {
    const [entry] = await engine.apply([{ operation: 'navigate', path: 7 } as never]);

    expect(entry.refused).toBe('unsupported');
    expect(entry.detail).toContain('path must be string');
  });
});
