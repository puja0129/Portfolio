/**
 * Representative schemas, local sample API payloads, and Laravel patterns
 * illustrating Puja Lakum's documented project domains.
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
        x: 4,
        y: 12,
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
        x: 36,
        y: 10,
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
        x: 68,
        y: 10,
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
        x: 36,
        y: 58,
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
        x: 68,
        y: 58,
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
        x: 6,
        y: 12,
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
        x: 6,
        y: 58,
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
        x: 38,
        y: 28,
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
        x: 70,
        y: 28,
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
  qpds: {
    name: 'QPDS Vault',
    subtitle: 'Encrypted distribution schema with scheduled unlock windows and audit trail.',
    tables: [
      {
        id: 'centers',
        name: 'exam_centers',
        x: 6,
        y: 16,
        columns: [
          { name: 'id', type: 'BIGINT', key: 'PK' },
          { name: 'code', type: 'VARCHAR(24)', key: 'UQ' },
          { name: 'otp_enabled', type: 'BOOLEAN' }
        ],
        note: 'Verified institutional centers authorized to receive papers.'
      },
      {
        id: 'papers',
        name: 'question_papers',
        x: 38,
        y: 14,
        columns: [
          { name: 'id', type: 'BIGINT', key: 'PK' },
          { name: 'cipher_path', type: 'VARCHAR(255)' },
          { name: 'unlock_at', type: 'DATETIME', key: 'IDX' },
          { name: 'checksum', type: 'CHAR(64)' }
        ],
        note: 'AES-256 encrypted file stored outside public webroot with unlock time.'
      },
      {
        id: 'unlock_keys',
        name: 'unlock_grants',
        x: 70,
        y: 16,
        columns: [
          { name: 'id', type: 'BIGINT', key: 'PK' },
          { name: 'paper_id', type: 'BIGINT', key: 'FK' },
          { name: 'center_id', type: 'BIGINT', key: 'FK' },
          { name: 'verified_at', type: 'DATETIME' }
        ],
        note: 'Links OTP-verified center session to eligible scheduled release.'
      },
      {
        id: 'audit_logs',
        name: 'audit_logs',
        x: 38,
        y: 60,
        columns: [
          { name: 'id', type: 'BIGINT', key: 'PK' },
          { name: 'paper_id', type: 'BIGINT', key: 'FK' },
          { name: 'center_id', type: 'BIGINT', key: 'FK' },
          { name: 'action', type: 'VARCHAR(40)' }
        ],
        note: 'Append-only log tracking every unlock, denial, and download.'
      }
    ],
    relations: [
      { from: 'centers', to: 'unlock_keys', label: '1 : N' },
      { from: 'papers', to: 'unlock_keys', label: '1 : N' },
      { from: 'papers', to: 'audit_logs', label: '1 : N' },
      { from: 'centers', to: 'audit_logs', label: '1 : N' }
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
    id: 'qpds-locked',
    method: 'GET',
    path: '/api/v1/papers/EXAM-CS-301/download',
    middleware: 'auth · otp.verified · unlock.window',
    summary: 'Shows how QPDS denies premature download requests and records an audit event.',
    requestBody: null,
    status: '403 Forbidden',
    response: {
      note: 'LOCAL SAMPLE DATA — not connected to a live server',
      error: 'PAPER_LOCKED',
      message: 'Server clock precedes scheduled unlock window.',
      audit_logged: true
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
    note: 'Representative pattern preventing overlapping room or seat reservations.',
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
  },
  {
    id: 'qpds',
    title: 'Unlock Gate + Audit',
    stack: 'Laravel · Security Pattern',
    note: 'Representative server-clock unlock gate for confidential exam releases.',
    code: `abort_if(now()->lt($paper->unlock_at), 403, 'Paper is locked.');
abort_unless($request->session()->get('otp_verified') === true, 403, 'OTP required.');

AuditLog::create([
    'paper_id'  => $paper->id,
    'center_id' => $request->user()->center_id,
    'action'    => 'paper_unlocked',
    'logged_at' => now(),
]);`
  }
];
