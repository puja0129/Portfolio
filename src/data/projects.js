export const PROJECTS_DATA = [
  {
    id: 'crm-system',
    title: 'CRM System (Live System)',
    category: 'laravel',
    image: 'images/project_crm.svg',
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
    demo: 'https://github.com/puja0129/CRM',
    monogram: 'CRM',
    accent: '#3e4738',
    repoSlug: 'puja0129/CRM',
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
          { label: 'Presentation', detail: 'Blade Admin Views · Kanban UI · Chart.js' },
          { label: 'Routing & Auth', detail: 'Role Middleware · FormRequest Validation · CSRF' },
          { label: 'Domain Layer', detail: 'Lead Pipeline · Activity Logger · Notification Events' },
          { label: 'Persistence', detail: 'MySQL (users, roles, leads, deals, activities)' }
        ]
      },
      codeHighlight: {
        title: 'Representative RBAC Lead Scope Pattern',
        note: 'Illustrative Laravel pattern showing role-scoped lead queries (not copied verbatim from a private deployment).',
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
    id: 'ecommerce',
    title: 'KunjMart E-Commerce Platform',
    category: 'laravel',
    image: 'images/project_ecommerce.svg',
    description: 'Modern shopping store with real-time product search, persistent shopping cart, secure checkout simulation, and order status tracking dashboard.',
    tech: ['PHP', 'Laravel', 'MySQL', 'JavaScript', 'Razorpay API'],
    features: [
      'Product Catalog with Instant Filtering & AJAX Search',
      'Dynamic Shopping Cart & Saved Wishlist',
      'Multi-Step Checkout with Payment Gateway Integration',
      'User Order History & Live Delivery Status Tracking',
      'Admin Product & Inventory Control Panel'
    ],
    github: 'https://github.com/puja0129/kunjmart',
    demo: 'https://github.com/puja0129/kunjmart',
    monogram: 'KM',
    accent: '#b86b42',
    repoSlug: 'puja0129/kunjmart',
    caseStudy: {
      problem: 'Shoppers needed a fast storefront with instant catalog filtering, reliable cart persistence, and transparent multi-step order status updates.',
      contribution: 'Implemented storefront catalog browsing, AJAX search/filtering, cart and wishlist workflows, checkout integration with Razorpay API, and admin inventory controls.',
      decisions: [
        'Persisted cart and wishlist state in MySQL for authenticated shoppers so sessions survive across devices.',
        'Split checkout into clear validation, payment confirmation, and order-record steps wrapped in database transactions.',
        'Used lightweight AJAX endpoints for filtering without reloading the full catalog layout.'
      ],
      challenges: [
        'Keeping displayed stock quantities synchronized with cart deductions during checkout.',
        'Handling payment callback verification cleanly before transitioning order status.'
      ],
      architecture: {
        summary: 'Storefront + admin panel sharing Eloquent catalog/order models with a dedicated payment verification flow.',
        layers: [
          { label: 'Storefront UI', detail: 'Catalog Grid · AJAX Search · Multi-Step Checkout' },
          { label: 'API & Guards', detail: 'Cart Endpoints · Auth Session · Checkout Validation' },
          { label: 'Commerce Services', detail: 'Order Builder · Razorpay Verification · Stock Sync' },
          { label: 'Database', detail: 'MySQL (products, categories, carts, orders, items)' }
        ]
      },
      codeHighlight: {
        title: 'Representative Product Filter Query Pattern',
        note: 'Illustrative Laravel pattern for safe parameterized catalog filtering.',
        language: 'PHP / Laravel',
        snippet: `$products = Product::query()
    ->when($request->filled('q'), fn ($q) =>
        $q->where('name', 'like', '%' . $request->string('q') . '%'))
    ->when($request->filled('category'), fn ($q) =>
        $q->where('category_id', $request->integer('category')))
    ->where('stock', '>', 0)
    ->paginate(12);`
      }
    }
  },
  {
    id: 'hotel-mgmt',
    title: 'Hotel Management System',
    category: 'systems',
    image: 'images/project_hotel.svg',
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
    demo: 'https://github.com/puja0129/hotel-management',
    monogram: 'HM',
    accent: '#8e764d',
    repoSlug: 'puja0129/hotel-management',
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
    title: 'Tours & Travel Portal',
    category: 'web-apps',
    image: 'images/project_travel.svg',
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
    demo: 'https://github.com/puja0129/Tours',
    monogram: 'TT',
    accent: '#466d6b',
    repoSlug: 'puja0129/Tours',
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
    title: 'Pharmacy Management System (Pharma)',
    category: 'systems',
    image: 'images/project_pharmacy.svg',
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
    demo: 'https://github.com/puja0129/Pharma',
    monogram: 'PH',
    accent: '#4d7763',
    repoSlug: 'puja0129/Pharma',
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
    id: 'bus-booking',
    title: 'Bus Ticket Booking System',
    category: 'web-apps',
    image: 'images/project_bus.svg',
    description: 'Online transit ticketing portal with interactive seat layout selector, schedule search by origin/destination, and digital e-ticket generation.',
    tech: ['PHP', 'MySQL', 'JavaScript', 'HTML5 Canvas'],
    features: [
      'Visual Interactive Bus Seat Matrix Selection',
      'Route Schedule & Fare Management Engine',
      'Instant Digital E-Ticket Generation with QR Code',
      'Passenger Booking History & Ticket Cancellation',
      'Bus Fleet Operator Admin Portal'
    ],
    github: 'https://github.com/puja0129/BusTicketBooking',
    demo: 'https://github.com/puja0129/BusTicketBooking',
    monogram: 'BB',
    accent: '#5a6778',
    repoSlug: 'puja0129/BusTicketBooking',
    caseStudy: {
      problem: 'Passengers needed an intuitive way to search transit schedules, pick exact seats visually, and receive verifiable digital tickets without counter queues.',
      contribution: 'Built the interactive HTML5 Canvas seat matrix, origin/destination schedule search, QR e-ticket output, cancellation workflow, and operator management portal.',
      decisions: [
        'Rendered seats with clear free/booked/selected states mapped to persistent seat IDs per trip schedule.',
        'Rechecked seat availability inside a server-side MySQL transaction before confirming bookings.',
        'Generated unique ticket references linked to passenger history and cancellation status.'
      ],
      challenges: [
        'Preventing two passengers from confirming the same seat on the same departure.',
        'Keeping seat selection accurate across varying viewport widths.'
      ],
      architecture: {
        summary: 'Transit search and booking portal backed by transactional seat allocation and QR e-ticket generation.',
        layers: [
          { label: 'Passenger UI', detail: 'Route Search · Canvas Seat Matrix · E-Ticket View' },
          { label: 'Booking Logic', detail: 'Availability Lock · Fare Calc · Cancellation Flow' },
          { label: 'Operator Portal', detail: 'Fleet Schedules · Route Fares · Manifests' },
          { label: 'Database', detail: 'MySQL (buses, routes, schedules, tickets)' }
        ]
      },
      codeHighlight: {
        title: 'Representative Seat Allocation Guard',
        note: 'Illustrative PHP/MySQL transaction preventing duplicate seat booking.',
        language: 'PHP / PDO',
        snippet: `$pdo->beginTransaction();
$stmt = $pdo->prepare(
    'SELECT seat_no FROM tickets WHERE schedule_id = ? AND status = "confirmed" FOR UPDATE'
);
$stmt->execute([$scheduleId]);
$taken = $stmt->fetchAll(PDO::FETCH_COLUMN);
// Reject if requested seat is already in $taken before INSERT`
      }
    }
  },
  {
    id: 'question-distribution',
    title: 'Question Paper Distribution System (QPDS)',
    category: 'systems',
    image: 'images/project_exam.svg',
    description: 'High-security encrypted question paper delivery platform designed for educational institutions with scheduled key unlocks and access audit logs.',
    tech: ['PHP', 'Laravel', 'MySQL', 'Encryption APIs'],
    features: [
      'AES-256 Encrypted Storage of Examination Papers',
      'Scheduled Time-Based Key Unlocking Engine',
      'Role-Based Exam Center Verification & OTP',
      'Comprehensive Immutable Access Audit Logs',
      'Watermarked PDF Distribution on Unlock'
    ],
    github: 'https://github.com/puja0129/Qpds',
    demo: 'https://github.com/puja0129/Qpds',
    monogram: 'QP',
    accent: '#6e5662',
    repoSlug: 'puja0129/Qpds',
    caseStudy: {
      problem: 'Educational institutions distributing exam papers digitally face strict confidentiality requirements: zero early access, verified centers, and traceable accountability.',
      contribution: 'Implemented AES-256 encrypted storage workflows, time-window unlock checks, OTP center verification, immutable audit logging, and watermarked PDF delivery.',
      decisions: [
        'Enforced unlock eligibility strictly via server clock comparisons rather than client timers.',
        'Recorded every access attempt (allowed or denied) with actor, center, timestamp, and action in append-only audit rows.',
        'Applied dynamic watermarking at release time to trace each downloaded copy to its exam center.'
      ],
      challenges: [
        'Ensuring unencrypted papers are never served directly from publicly reachable storage paths.',
        'Keeping OTP verification and release timing reliable across exam center logins.'
      ],
      architecture: {
        summary: 'Security-focused release pipeline combining encrypted private storage, server-side unlock gates, and audit logging.',
        layers: [
          { label: 'Center Portal', detail: 'Role Login · OTP Verification · Release View' },
          { label: 'Security Gate', detail: 'Time-Window Check · AES-256 Decrypt · Watermark' },
          { label: 'Audit Trail', detail: 'Append-Only Access Logs · Center Attribution' },
          { label: 'Private Storage', detail: 'Non-Public Disk + MySQL Metadata' }
        ]
      },
      codeHighlight: {
        title: 'Representative Scheduled Unlock Gate Pattern',
        note: 'Illustrative server-side check enforcing release window and OTP state.',
        language: 'PHP / Laravel',
        snippet: `abort_if(now()->lt($paper->unlock_at), 403, 'Paper is locked.');
abort_unless($session->otp_verified_at !== null, 403, 'OTP required.');

AuditLog::create([
    'paper_id'  => $paper->id,
    'center_id' => $user->center_id,
    'action'    => 'paper_unlocked',
    'logged_at' => now(),
]);`
      }
    }
  }
];
