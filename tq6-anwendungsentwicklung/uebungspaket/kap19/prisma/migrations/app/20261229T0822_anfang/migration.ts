#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/86027a01d9d097dbd911ac3a25e4772233a927e2806c8bf9b42e9af483d71ab1/contract';
import endContract from '../../snapshots/86027a01d9d097dbd911ac3a25e4772233a927e2806c8bf9b42e9af483d71ab1/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, primaryKey } from '@prisma/orm-postgres/migration';

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: 'public' }),
      this.createTable({
        schema: 'public',
        table: 'Bestand',
        columns: [
          col('frei', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('tag', 'date', { notNull: true, codecRef: { codecId: 'pg/date-string@1' } }),
          col('torteId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['torteId', 'tag'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'Bestellung',
        columns: [
          col('abholtag', 'date', { notNull: true, codecRef: { codecId: 'pg/date-string@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'Position',
        columns: [
          col('bestellungId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('cent', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('stueck', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('torteId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['bestellungId', 'torteId'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'Torte',
        columns: [
          col('cent', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Bestand',
        index: 'Bestand_torteId_idx_87d12538',
        columns: ['torteId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Bestellung',
        index: 'Bestellung_abholtag_idx_d00cdfac',
        columns: ['abholtag'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Position',
        index: 'Position_bestellungId_idx_3f9f52bd',
        columns: ['bestellungId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Position',
        index: 'Position_torteId_idx_87d12538',
        columns: ['torteId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Bestand',
        foreignKey: {
          name: 'Bestand_torteId_fkey',
          columns: ['torteId'],
          references: { schema: 'public', table: 'Torte', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Position',
        foreignKey: {
          name: 'Position_bestellungId_fkey',
          columns: ['bestellungId'],
          references: { schema: 'public', table: 'Bestellung', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Position',
        foreignKey: {
          name: 'Position_torteId_fkey',
          columns: ['torteId'],
          references: { schema: 'public', table: 'Torte', columns: ['id'] },
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
