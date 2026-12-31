/**
 * Project catalog for Black Monochrome × Experimental Motion.
 *
 * Strictly includes the 7 requested categories (Bus Ticket Booking excluded;
 * no duplicate hotel-management or SEO entries).
 *
 * Verification status:
 * - 'verified': details, tech stack, features, and GitHub URL preserved from existing local codebase.
 * - 'pending':  live GitHub repository could not be accessed during this session
 *               (permission prompt timed out); no links, metrics, features, or tech stacks invented.
 */

export const PROJECTS_DATA = [
  {
    id: 'ai-local-business',
    title: 'AI Local Business',
    category: 'ai-saas',
    categoryLabel: 'AI / Business Technology',
    image: 'images/exhibit_ai_local.svg',
    isConceptualPreview: true,
    repoStatus: 'pending',
    description: 'Conceptual exhibition preview listed under AI / Business Technology. Repository URL, verified technology stack, and feature notes will be added once repository inspection is permitted.',
    tech: [],
    features: [],
    github: null,
    demo: null,
    monogram: 'AI',
    repoSlug: null,
    gridSpan: 'span-7',
    signatureEffect: 'portal'
  },
  {
    id: 'siteverve-seo',
    title: 'SiteVerve SEO Audit Tool',
    category: 'ai-saas',
    categoryLabel: 'SaaS / SEO Technology',
    image: 'images/exhibit_siteverve.svg',
    isConceptualPreview: true,
    repoStatus: 'pending',
    description: 'Conceptual exhibition preview listed under SaaS / SEO Technology. Repository URL, verified technology stack, and audit workflow details will be linked after source inspection.',
    tech: [],
    features: [],
    github: null,
    demo: null,
    monogram: 'SV',
    repoSlug: null,
    gridSpan: 'span-5',
    signatureEffect: 'shutter'
  },
  {
    id: 'crm-system',
    title: 'CRM',
    category: 'enterprise',
    categoryLabel: 'Enterprise Software',
    image: 'images/exhibit_crm.svg',
    isConceptualPreview: true,
    repoStatus: 'verified',
    description: 'Enterprise Customer Relationship Management platform featuring role-based access control, lead pipelines, activity logging, and real-time sales reporting.',
    tech: ['PHP 8.2', 'Laravel', 'MySQL', 'JavaScript', 'Chart.js'],
    features: [
      'Role-Based Access Control (Admin, Manager, Sales Rep)',
      'Dynamic Lead Pipeline & Kanban Stage Tracking',
      'Interactive Analytics Dashboard powered by Chart.js',
      'Automated Email Notifications & Activity Logging',
      'Exportable Reports (CSV/PDF) & Customer Profiling'
    ],
    github: 'https://github.com/puja0129/CRM',
    demo: null,
    monogram: 'CRM',
    repoSlug: 'puja0129/CRM',
    gridSpan: 'span-12',
    signatureEffect: 'paper-burn',
    caseStudy: {
      problem: 'Sales teams managing leads across spreadsheets lacked role visibility, consistent follow-up tracking, and structured stage reporting.',
      contribution: 'Architected CRM modules, Laravel RESTful endpoints, MySQL relational schemas, RBAC permissions, and custom admin reporting views.',
      decisions: [
        'Separated leads, customer profiles, activities, and deals into normalized MySQL tables with foreign keys.',
        'Centralized role checks in Laravel middleware/policies so Admin, Manager, and Sales Rep access stays consistent across web and API routes.',
        'Fed Chart.js dashboards from aggregated SQL queries rather than heavy client-side loops.'
      ],
      challenges: [
        'Preventing unauthorized stage updates when multiple roles share the same pipeline view.',
        'Keeping activity logs immutable and readable while supporting CSV/PDF report exports.'
      ],
      architecture: {
        summary: 'Layered Laravel MVC architecture with role-gated controllers, Eloquent models, and asynchronous dashboard endpoints.',
        layers: [
          { label: 'Presentation', detail: 'Admin Views · Kanban UI · Chart.js' },
          { label: 'Routing & Auth', detail: 'Role Middleware · Validation · CSRF' },
          { label: 'Domain Layer', detail: 'Lead Pipeline · Activity Logger · Notifications' },
          { label: 'Persistence', detail: 'MySQL (users, roles, leads, deals, activities)' }
        ]
      },
      codeHighlight: {
        title: 'Representative RBAC Lead Scope Pattern',
        note: 'Illustrative Laravel pattern showing role-scoped lead queries (not copied verbatim from a private repo).',
        language: 'PHP / Laravel',
        snippet: `public function scopeVisibleTo(Builder $query, User $user): Builder
{
    return match ($user->role?->slug) {
        'admin'   => $query,
        'manager' => $query->where('team_id', $user->team_id),
        default   => $query->where('assigned_to', $user->id),
    };
}`
      }
    }
  },
  {
    id: 'hotel-mgmt',
    title: 'Hotel Management System',
    category: 'systems',
    categoryLabel: 'Hospitality Software',
    image: 'images/exhibit_hotel.svg',
    isConceptualPreview: true,
    repoStatus: 'verified',
    description: 'End-to-end hotel administration platform managing room reservations, guest check-in/out workflows, billing invoice generation, and housekeeping status.',
    tech: ['PHP', 'Laravel', 'MySQL', 'JavaScript', 'CSS Grid'],
    features: [
      'Real-time Room Availability & Reservation Calendar',
      'Guest Check-In/Check-Out & Document Storage',
      'Automated Billing & Instant PDF Receipt Generation',
      'Housekeeping Status & Maintenance Request Tracker',
      'Financial Revenue & Room Occupancy Analytics'
    ],
    github: 'https://github.com/puja0129/hotel-management',
    demo: null,
    monogram: 'HM',
    repoSlug: 'puja0129/hotel-management',
    gridSpan: 'span-6',
    signatureEffect: 'shutter',
    caseStudy: {
      problem: 'Front-desk operations required a single workspace coordinating room availability, guest check-in/out documents, housekeeping, and accurate billing.',
      contribution: 'Designed the reservation matrix, check-in/out lifecycle, PDF receipt generation, housekeeping status tracking, and MySQL booking schema.',
      decisions: [
        'Modeled date-range overlap detection directly in SQL so double-bookings cannot slip past client validation.',
        'Linked housekeeping state directly to room checkout events so staff immediately see rooms needing turnover.',
        'Calculated invoice totals server-side from nightly rate snapshots stored on the booking record.'
      ],
      challenges: [
        'Preventing overlapping reservation dates across simultaneous check-in requests.',
        'Preserving historical billing amounts when room base tariffs change later.'
      ],
      architecture: {
        summary: 'Operational hotel admin system linking front-desk calendar UI, billing calculation, and housekeeping states.',
        layers: [
          { label: 'Desk Dashboard', detail: 'CSS Grid Calendar · Check-In Forms · Status Board' },
          { label: 'Controllers', detail: 'Reservation · Billing · Housekeeping Actions' },
          { label: 'Core Logic', detail: 'Date-Overlap Guard · Invoice Snapshot · PDF Export' },
          { label: 'Persistence', detail: 'MySQL (rooms, bookings, guests, invoices)' }
        ]
      },
      codeHighlight: {
        title: 'Representative Date-Overlap Check Pattern',
        note: 'Illustrative SQL/Eloquent query preventing conflicting room reservations.',
        language: 'PHP / Laravel',
        snippet: `$hasConflict = Booking::query()
    ->where('room_id', $roomId)
    ->where('status', '!=', 'cancelled')
    ->where(function ($q) use ($checkIn, $checkOut) {
        $q->where('check_in', '<', $checkOut)
          ->where('check_out', '>', $checkIn);
    })->exists();`
      }
    }
  },
  {
    id: 'tours-travel',
    title: 'Tours',
    category: 'web-apps',
    categoryLabel: 'Travel / Tourism',
    image: 'images/exhibit_tours.svg',
    isConceptualPreview: true,
    repoStatus: 'verified',
    description: 'Feature-packed holiday booking and travel portal with interactive destination catalogs, custom itinerary request forms, and automated booking notifications.',
    tech: ['PHP', 'Laravel', 'MySQL', 'JavaScript ES6', 'CSS3'],
    features: [
      'Dynamic Travel Packages & Filterable Destinations',
      'Custom Trip Itinerary Builder & Direct Inquiry System',
      'Customer Reviews & Star Rating System',
      'Admin Portal for Package Management & Inquiries',
      'Responsive Mobile-First Reservation Flow'
    ],
    github: 'https://github.com/puja0129/Tours',
    demo: null,
    monogram: 'TT',
    repoSlug: 'puja0129/Tours',
    gridSpan: 'span-6',
    signatureEffect: 'ink',
    caseStudy: {
      problem: 'Travelers comparing packages across multiple destinations needed clear mobile-first browsing and an easy way to request tailored itineraries.',
      contribution: 'Built filterable destination pages, itinerary request validation, customer review ratings, automated inquiry notifications, and the admin package manager.',
      decisions: [
        'Structured packages with reusable day-by-day itinerary entries for clean admin editing.',
        'Prioritized mobile-first reservation steps so inquiry forms remain concise on smaller screens.',
        'Separated customer review moderation from public display queries.'
      ],
      challenges: [
        'Validating flexible custom-itinerary requests without frustrating travelers with rigid inputs.',
        'Keeping destination filtering responsive as package categories expand.'
      ],
      architecture: {
        summary: 'Public discovery storefront paired with an inquiry pipeline and package management portal.',
        layers: [
          { label: 'Frontend', detail: 'Mobile-First Packages · ES6 Filters · Rating UI' },
          { label: 'Request Layer', detail: 'Itinerary Validation · Notification Dispatch' },
          { label: 'Admin Portal', detail: 'Package CRUD · Inquiry Queue · Review Approval' },
          { label: 'Database', detail: 'MySQL (destinations, packages, inquiries, reviews)' }
        ]
      },
      codeHighlight: {
        title: 'Representative Inquiry Validation Pattern',
        note: 'Illustrative Laravel FormRequest rules for custom trip inquiries.',
        language: 'PHP / Laravel',
        snippet: `return [
    'destination_id' => ['required', 'exists:destinations,id'],
    'travel_date'    => ['required', 'date', 'after:today'],
    'travelers'      => ['required', 'integer', 'between:1,20'],
    'notes'          => ['nullable', 'string', 'max:1200'],
];`
      }
    }
  },
  {
    id: 'pharmacy-mgmt',
    title: 'Pharma Management',
    category: 'systems',
    categoryLabel: 'Inventory / Healthcare Software',
    image: 'images/exhibit_pharma.svg',
    isConceptualPreview: true,
    repoStatus: 'verified',
    description: 'Smart healthcare inventory and point-of-sale system with automated medicine expiration alerts, stock level tracking, and prescription billing.',
    tech: ['PHP', 'Laravel', 'MySQL', 'Vanilla JS', 'BarCode API'],
    features: [
      'POS Fast Billing Counter with Barcode Scanning',
      'Medicine Expiration & Re-order Stock Level Alerts',
      'Supplier Inventory Orders & Purchase Histories',
      'Prescription Document Attachment & Patient Records',
      'Daily & Monthly Profit Margins Financial Reports'
    ],
    github: 'https://github.com/puja0129/Pharma',
    demo: null,
    monogram: 'PH',
    repoSlug: 'puja0129/Pharma',
    gridSpan: 'span-7',
    signatureEffect: 'ink',
    caseStudy: {
      problem: 'Pharmacy counters must bill quickly while guarding against expired batches, low-stock blind spots, and unlinked prescription records.',
      contribution: 'Created barcode-assisted POS billing, batch expiry/re-order alert logic, supplier purchase tracking, prescription file attachments, and margin reporting views.',
      decisions: [
        'Tracked medicine inventory at the batch level (not just SKU totals) so expiration dates are accurate.',
        'Highlighted low-stock and near-expiry alerts directly inside the counter workflow.',
        'Stored prescription attachments behind validated server-side file paths and patient links.'
      ],
      challenges: [
        'Balancing fast barcode-driven checkout with batch expiry verification.',
        'Ensuring profit margin reports reconcile purchase batch costs with sale prices.'
      ],
      architecture: {
        summary: 'Batch-aware POS and inventory system separating supplier procurement, stock alerts, and billing.',
        layers: [
          { label: 'Counter UI', detail: 'Barcode Input · Fast Invoice · Alert Badges' },
          { label: 'Stock Services', detail: 'Batch Lookup · Expiry Window · Re-order Triggers' },
          { label: 'Compliance & Docs', detail: 'Prescription Storage · Supplier Ledger' },
          { label: 'Database', detail: 'MySQL (medicines, batches, suppliers, sales)' }
        ]
      },
      codeHighlight: {
        title: 'Representative Expiry Alert Scope Pattern',
        note: 'Illustrative Eloquent scope flagging batches nearing expiration.',
        language: 'PHP / Laravel',
        snippet: `public function scopeExpiringWithin(Builder $query, int $days = 30): Builder
{
    return $query
        ->where('quantity', '>', 0)
        ->whereBetween('expiry_date', [now()->toDateString(), now()->addDays($days)->toDateString()])
        ->orderBy('expiry_date');
}`
      }
    }
  },
  {
    id: 'urja-solar',
    title: 'Urja Solar',
    category: 'web-apps',
    categoryLabel: 'Renewable Energy / Business Website',
    image: 'images/exhibit_solar.svg',
    isConceptualPreview: true,
    repoStatus: 'pending',
    description: 'Conceptual exhibition preview listed under Renewable Energy / Business Website. Verified source stack, live URL, and feature list will be added once the repository is inspected.',
    tech: [],
    features: [],
    github: null,
    demo: null,
    monogram: 'US',
    repoSlug: null,
    gridSpan: 'span-5',
    signatureEffect: 'curtain'
  }
];
