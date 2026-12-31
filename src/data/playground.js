/**
 * Representative schemas, local sample API payloads, and Laravel patterns
 * illustrating verified project domains (CRM, Hotel Management, Pharma Management).
 *
 * IMPORTANT: All request/response demos run 100% locally against safe sample data
 * and are NOT connected to any live production backend.
 */

export const SCHEMA_MODELS = {
  crm: {
    name: 'CRM System',
    subtitle: 'Normalized MySQL schema for RBAC, lead pipeline, and audit trail.',
    tables: [
      {
        id: 'roles',
        name: 'roles',
        columns: [
          { name: 'id', type: 'BIGINT', key: 'PK' },
          { name: 'slug', type: 'VARCHAR(32)', key: 'UQ' },
          { name: 'label', type: 'VARCHAR(60)' }
        ],
        note: 'Defines Admin, Manager, and Sales Rep authorization scopes.'
      },
      {
        id: 'users',
        name: 'users',
        columns: [
          { name: 'id', type: 'BIGINT', key: 'PK' },
          { name: 'role_id', type: 'BIGINT', key: 'FK' },
          { name: 'team_id', type: 'BIGINT', key: 'IDX' },
          { name: 'email', type: 'VARCHAR(120)', key: 'UQ' }
        ],
        note: 'Authenticated staff accounts scoped by role and team.'
      },
      {
        id: 'leads',
        name: 'leads',
        columns: [
          { name: 'id', type: 'BIGINT', key: 'PK' },
          { name: 'assigned_to', type: 'BIGINT', key: 'FK' },
          { name: 'stage', type: 'ENUM', key: 'IDX' },
          { name: 'created_at', type: 'TIMESTAMP' }
        ],
        note: 'Kanban pipeline records indexed by stage for dashboard queries.'
      },
      {
        id: 'activities',
        name: 'activities',
        columns: [
          { name: 'id', type: 'BIGINT', key: 'PK' },
          { name: 'lead_id', type: 'BIGINT', key: 'FK' },
          { name: 'actor_id', type: 'BIGINT', key: 'FK' },
          { name: 'type', type: 'VARCHAR(40)' }
        ],
        note: 'Append-only log of calls, notes, and stage transitions.'
      },
      {
        id: 'deals',
        name: 'deals',
        columns: [
          { name: 'id', type: 'BIGINT', key: 'PK' },
          { name: 'lead_id', type: 'BIGINT', key: 'FK' },
          { name: 'status', type: 'VARCHAR(24)', key: 'IDX' },
          { name: 'closed_at', type: 'DATETIME' }
        ],
        note: 'Converted opportunities feeding sales reports and CSV exports.'
      }
    ],
    relations: [
      { from: 'roles', to: 'users', label: '1 : N' },
      { from: 'users', to: 'leads', label: '1 : N' },
      { from: 'users', to: 'activities', label: '1 : N' },
      { from: 'leads', to: 'activities', label: '1 : N' },
      { from: 'leads', to: 'deals', label: '1 : 1' }
    ]
  },
  hotel: {
    name: 'Hotel Management',
    subtitle: 'Booking-conflict-safe schema separating rooms, stays, and invoice snapshots.',
    tables: [
      {
        id: 'rooms',
        name: 'rooms',
        columns: [
          { name: 'id', type: 'BIGINT', key: 'PK' },
          { name: 'room_no', type: 'VARCHAR(16)', key: 'UQ' },
          { name: 'room_type', type: 'VARCHAR(40)' },
          { name: 'status', type: 'ENUM', key: 'IDX' }
        ],
        note: 'Tracks room inventory and live housekeeping availability.'
      },
      {
        id: 'guests',
        name: 'guests',
        columns: [
          { name: 'id', type: 'BIGINT', key: 'PK' },
          { name: 'full_name', type: 'VARCHAR(100)' },
          { name: 'contact', type: 'VARCHAR(40)' },
          { name: 'id_doc_path', type: 'VARCHAR(255)' }
        ],
        note: 'Stores guest profile and private check-in document reference.'
      },
      {
        id: 'bookings',
        name: 'bookings',
        columns: [
          { name: 'id', type: 'BIGINT', key: 'PK' },
          { name: 'room_id', type: 'BIGINT', key: 'FK' },
          { name: 'guest_id', type: 'BIGINT', key: 'FK' },
          { name: 'check_in / out', type: 'DATE', key: 'IDX' }
        ],
        note: 'Indexed date window guards against overlapping reservations.'
      },
      {
        id: 'invoices',
        name: 'invoices',
        columns: [
          { name: 'id', type: 'BIGINT', key: 'PK' },
          { name: 'booking_id', type: 'BIGINT', key: 'FK' },
          { name: 'rate_snapshot', type: 'DECIMAL' },
          { name: 'issued_at', type: 'TIMESTAMP' }
        ],
        note: 'Snapshots nightly rate so future tariff edits never alter old bills.'
      }
    ],
    relations: [
      { from: 'rooms', to: 'bookings', label: '1 : N' },
      { from: 'guests', to: 'bookings', label: '1 : N' },
      { from: 'bookings', to: 'invoices', label: '1 : 1' }
    ]
  },
  pharma: {
    name: 'Pharma Management',
    subtitle: 'Batch-level medicine inventory supporting expiry alerts and POS billing.',
    tables: [
      {
        id: 'medicines',
        name: 'medicines',
        columns: [
          { name: 'id', type: 'BIGINT', key: 'PK' },
          { name: 'sku', type: 'VARCHAR(40)', key: 'UQ' },
          { name: 'barcode', type: 'VARCHAR(64)', key: 'IDX' },
          { name: 'reorder_level', type: 'INT' }
        ],
        note: 'Catalog entry linked to barcode scanning and low-stock threshold.'
      },
      {
        id: 'batches',
        name: 'batches',
        columns: [
          { name: 'id', type: 'BIGINT', key: 'PK' },
          { name: 'medicine_id', type: 'BIGINT', key: 'FK' },
          { name: 'expiry_date', type: 'DATE', key: 'IDX' },
          { name: 'quantity', type: 'INT' }
        ],
        note: 'Tracks stock per batch so expiry alerts stay exact.'
      },
      {
        id: 'suppliers',
        name: 'suppliers',
        columns: [
          { name: 'id', type: 'BIGINT', key: 'PK' },
          { name: 'name', type: 'VARCHAR(120)' },
          { name: 'contact', type: 'VARCHAR(60)' }
        ],
        note: 'Procurement source records for supplier orders and history.'
      },
      {
        id: 'sales',
        name: 'sales',
        columns: [
          { name: 'id', type: 'BIGINT', key: 'PK' },
          { name: 'batch_id', type: 'BIGINT', key: 'FK' },
          { name: 'rx_path', type: 'VARCHAR(255)' },
          { name: 'billed_at', type: 'TIMESTAMP' }
        ],
        note: 'POS invoice rows linking sold batch and optional prescription.'
      }
    ],
    relations: [
      { from: 'medicines', to: 'batches', label: '1 : N' },
      { from: 'batches', to: 'sales', label: '1 : N' },
      { from: 'suppliers', to: 'batches', label: '1 : N' }
    ]
  }
};

export const SAMPLE_API_ENDPOINTS = [
  {
    id: 'crm-leads',
    method: 'GET',
    path: '/api/v1/leads?stage=qualified',
    middleware: 'auth:sanctum · role:manager,admin',
    summary: 'Returns role-scoped pipeline leads filtered by stage (local sample data).',
    requestBody: null,
    status: '200 OK',
    response: {
      note: 'LOCAL SAMPLE DATA — not connected to a live server',
      stage: 'qualified',
      items: [
        { id: 'LD-104', organization: 'Sample Retail Group', owner: 'Sales Rep A', stage: 'qualified' },
        { id: 'LD-109', organization: 'Example Logistics Co.', owner: 'Sales Rep B', stage: 'qualified' }
      ]
    }
  },
  {
    id: 'hotel-availability',
    method: 'POST',
    path: '/api/v1/bookings/check-availability',
    middleware: 'throttle:60,1 · validate:dates',
    summary: 'Illustrates server-side room date-overlap guard before reservation creation.',
    requestBody: {
      room_id: 204,
      check_in: '2026-06-12',
      check_out: '2026-06-15'
    },
    status: '200 OK',
    response: {
      note: 'LOCAL SAMPLE DATA — not connected to a live server',
      room_id: 204,
      available: true,
      conflict_checked_in_sql: true,
      next_step: 'POST /api/v1/bookings'
    }
  },
  {
    id: 'pharma-expiring',
    method: 'GET',
    path: '/api/v1/batches/expiring?days=30',
    middleware: 'auth · role:pharmacist,admin',
    summary: 'Shows near-expiry batch alert response format (local sample data).',
    requestBody: null,
    status: '200 OK',
    response: {
      note: 'LOCAL SAMPLE DATA — not connected to a live server',
      window_days: 30,
      batches: [
        { batch_code: 'SAMPLE-B01', medicine: 'Example Tablet', expires_in_days: 18 }
      ]
    }
  }
];

export const CODE_SNIPPETS = [
  {
    id: 'rbac',
    title: 'Role Middleware',
    stack: 'PHP 8.2 · Laravel',
    note: 'Representative pattern for consistent web and API role enforcement.',
    code: `final class EnsureRole
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $role = $request->user()?->role?->slug;
        abort_unless($role && in_array($role, $roles, true), 403, 'Unauthorized');
        return $next($request);
    }
}`
  },
  {
    id: 'expiry',
    title: 'Batch Expiry Scope',
    stack: 'Eloquent ORM · MySQL',
    note: 'Representative query scope supporting pharmacy expiration alerts.',
    code: `public function scopeExpiringSoon(Builder $query, int $days = 30): Builder
{
    return $query
        ->where('quantity', '>', 0)
        ->whereBetween('expiry_date', [
            now()->toDateString(),
            now()->addDays($days)->toDateString(),
        ])
        ->orderBy('expiry_date');
}`
  },
  {
    id: 'validation',
    title: 'Availability Guard',
    stack: 'PHP · Transactional SQL',
    note: 'Representative pattern preventing overlapping room reservations.',
    code: `DB::transaction(function () use ($roomId, $checkIn, $checkOut) {
    $conflict = Booking::query()
        ->where('room_id', $roomId)
        ->where('status', '!=', 'cancelled')
        ->where('check_in', '<', $checkOut)
        ->where('check_out', '>', $checkIn)
        ->lockForUpdate()
        ->exists();

    abort_if($conflict, 409, 'Room already reserved for selected dates.');
});`
  }
];
