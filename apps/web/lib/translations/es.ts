import type { Translations } from "./types";

export const es = {
  common: {
    appName: "KredoWork",
    changeLanguage: "Idioma",
    navAria: "Navegación principal",
    solanaDevnet: "Modo de prueba · Solana",
    devnetNote:
      "Plataforma en modo de prueba seguro con saldo ficticio sin valor monetario real.",
    backHome: "Volver al inicio",
    openMenu: "Abrir menú",
    closeMenu: "Cerrar menú",
    footerNavAria: "Navegación del pie de página",
    builtOnSolana: "Impulsado por Solana · Modo prueba",
    openCoordination: "Alcance claro. Pagos asegurados.",
    builtForMaintainers:
      "Hecho para quienes construyen y mantienen software abierto.",
    brandHome: "KredoWork inicio",
    loadingTasks: "Cargando tareas",
    loadingProfile: "Cargando perfil",
  },
  languages: {
    english: "English",
    spanish: "Español",
    french: "Francés",
  },
  nav: {
    about: "Cómo funciona",
    bounties: "Explorar tareas",
    register: "Comenzar",
    accountAccess: "Entrar / Registrarse",
    account: "Cuenta",
    home: "Inicio",
    newBounty: "Nueva tarea",
    newWorkspace: "Nuevo espacio",
    workspaces: "Espacios",
  },
  home: {
    workOpen: "El buen trabajo",
    deserves: "merece",
    rewards: "pago seguro.",
    reward: "Recompensa",
    workflowAria: "Cómo funciona KredoWork",
    bottomAria: "Conoce la plataforma",
    lede: "KredoWork conecta equipos que necesitan avanzar con desarrolladores listos para entregar. Cada tarea tiene requisitos claros, recompensa reservada desde el inicio y pago automático al aprobarse, sin intermediarios.",
    createAccount: "Empezar ahora",
    learnMore: "Ver cómo funciona",
    devnetTrust:
      "Pruébalo gratis en modo de prueba, sin arriesgar dinero real.",
    bottomLabel: "Una forma más justa de colaborar",
    bottomStrong:
      "Objetivos claros desde el día uno. Pago automático al entregar.",
    bottomHowItWorks: "Cómo funciona",
    bottomOpenTasks: "Ver tareas abiertas",
    trustCaption: "Cada entrega suma a tu historial.",
    taskScopeLabel: "entregables claros",
    reviewByCommunity: "revisión transparente",
    escrowStatus: "pago asegurado desde el inicio",
    workDefined:
      "Requisitos, plazos y recompensa quedan definidos antes de escribir una sola línea de código.",
    fundsEscrowed:
      "El dinero queda protegido y reservado desde el primer momento hasta que se revise tu entrega.",
    communityReviewed:
      "La revisión tiene un plazo fijo y, una vez aprobada, el pago se libera automáticamente.",
    createWorkspace: "Crear espacio",

    guaranteeCustodyLabel: "Modelo de custodia",
    guaranteeCustodyTitle: "0 Llaves maestras de admin",
    guaranteeCustodyBody:
      "Los fondos viven en PDAs de tareas aisladas gobernadas estrictamente por las reglas del espacio.",

    guaranteeDisputeLabel: "Resolución de disputas",
    guaranteeDisputeTitle: "Panel vinculado 2-de-3",
    guaranteeDisputeBody:
      "Los bonos económicos de desafío y defensa disuaden disputas frívolas en Devnet.",

    guaranteeActivityLabel: "Actividad en vivo en Devnet",
    guaranteeActivityFallbackTitle: "15 instrucciones on-chain",
    guaranteeActivityFallbackBody:
      "Verificado por más de 70 pruebas de integración LiteSVM e indexación de eventos en tiempo real.",
    guaranteeActivityLiveTitle: "{{open}} abiertas · {{settled}} liquidadas",
    guaranteeActivityLiveBody:
      "{{sol}} SOL rastreados actualmente en los espacios.",

    guaranteeIdentityLabel: "Identidad y prueba",
    guaranteeIdentityTitle: "Reputación portátil",
    guaranteeIdentityBody:
      "Cada pago, revisión y arbitraje construye un historial verificable en la wallet.",

    howItWorksKicker: "Cómo funciona",
    deterministicTitle: "Garantía determinista del commit al pago",
    browseLiveTasks: "Ver tareas activas",

    lifecycleLockTitle: "Bloquear recompensa y hash SHA-256",
    lifecycleLockBody:
      "Los patrocinadores configuran un espacio con quórums de revisores personalizados y bloquean SOL en una bóveda PDA aislada antes de comenzar.",
    lifecycleSubmitTitle: "Enviar y anclar entregable",
    lifecycleSubmitBody:
      "Los contribuidores envían código y abren un pull request. KredoWork hashea el entregable del lado del cliente y ancla el digest en Solana Devnet.",
    lifecycleReviewTitle: "Revisión por quórum y ventana de desafío",
    lifecycleReviewBody:
      "Los revisores autorizados aprueban on-chain. Alcanzar el quórum abre una ventana optimista transparente donde cualquiera puede impugnar aprobaciones inválidas.",
    lifecycleSettleTitle: "Liquidación sin permisos",
    lifecycleSettleBody:
      "Cuando la ventana de desafío cierra sin impugnaciones, cualquier wallet puede ejecutar la liquidación final—liberando el SOL en garantía y actualizando la reputación on-chain.",

    gameTheoryBadge: "Seguridad de teoría de juegos",
    bondedArbitrationTitle:
      "Aprobaciones optimistas respaldadas por arbitraje vinculado",
    bondedArbitrationBody:
      "A diferencia de contratos de escrow simples donde el patrocinador puede retener los fondos o un servidor comprometido puede drenar recompensas, KredoWork aplica responsabilidad simétrica on-chain.",
    bondedArbitrationBullet1:
      "Impugna rechazos injustos o preaprobaciones automáticas antes de que los fondos salgan de la garantía.",
    bondedArbitrationBullet2:
      "Tres árbitros independientes votan on-chain con mayoría 2-de-3 y slashing automático de bonos.",
    bondedArbitrationBullet3:
      "La finalización sin permisos garantiza que los contribuidores puedan reclamar pagos sin esperar al patrocinador.",

    verifiableBadge: "Infraestructura verificable",
    builtOnSolanaAnchorTitle: "Construido nativamente en Solana y Anchor",
    builtOnSolanaAnchorBody:
      "Inspecciona el programa Anchor en vivo en Devnet, conecta con cualquier proveedor Wallet Standard y construye reputación portátil entre espacios open-source.",

    devnetProgramIdLabel: "ID del programa en Devnet",
    solanaExplorer: "Explorador de Solana",
    connectWalletToStart: "Conecta tu wallet para empezar",
  },
  bounties: {
    title: "Tareas abiertas.",
    updated: "Activo en modo de prueba",
    filterLabel: "Filtrar por estado",
    searchAria: "Buscar tareas",
    searchPlaceholder: "Buscar por tarea o espacio",
    listHeadTask: "Tarea / espacio",
    listHeadEscrow: "Recompensa",
    listHeadDeadline: "Fecha límite",
    listHeadApproval: "Revisión",
    listHeadSpec: "Detalle",
    vaultLocked: "reservados de antemano",
    daysRemaining: "Quedan {{days}} días",
    finished: "Cerrada",
    copyHash: "Copiar código de verificación {{hash}}",
    viewBounty: "Ver {{title}}",
    emptyTitleQuery: "No encontramos tareas con ese filtro.",
    emptyNone: "No hay tareas en estado «{{status}}» ahora mismo.",
    emptySubQuery: "Prueba con otro término o espacio de trabajo.",
    emptyDisputed: "Las entregas en revisión por desacuerdo aparecerán aquí.",
    emptyDefault: "Explora otras pestañas para encontrar tareas disponibles.",
    emptyButton: "Ver tareas abiertas",
    showing: "Mostrando {{from}} de {{to}} tareas",
    tasks: "tareas",
    proofOpen: "Reglas transparentes",
    proofTasks: "entregas verificadas",
    proofNoMasterKey: "Sin intermediarios",
    proofEscrow: "Pagos protegidos",
    proofAria: "Garantías de la plataforma",
    footerBuilt: "Construido sobre Solana",
    clearSearch: "Limpiar búsqueda",
    createTitle: "Trabajo claro.",
    createLede:
      "Define la tarea, cómo se verificará y la recompensa retenida en garantía.",
    createImpact: "Impacto real",
    noWorkspacesTitle: "Aún no hay espacios de trabajo",
    noWorkspacesBody:
      "Cada tarea pertenece a un espacio que define sus revisores y reglas de disputa. Crea tu primer espacio en Devnet para publicar una tarea.",
    createWorkspace: "Crear un espacio",
    defineWork: "Definir el trabajo",
    taskTitle: "Título de la tarea",
    taskTitlePlaceholder: "p. ej. Añade alertas de disponibilidad de RPC",
    workspaceLabel: "Espacio",
    summary: "Resumen",
    summaryPlaceholder: "Contexto y alcance de la tarea",
    acceptanceCriteria: "Criterios de aceptación",
    acceptanceHint:
      "Se usa para crear una huella SHA-256 de la especificación.",
    acceptancePlaceholder:
      "Describe cómo se comprobará el resultado\nUn criterio por línea",
    specHashLong: "Huella SHA-256 de la especificación",
    specHash: "Hash de la especificación",
    specHashPending:
      "Añade un título, resumen y criterios para calcular el hash",
    rewardAndDeadline: "Recompensa y plazo",
    rewardInEscrow: "Recompensa en garantía",
    deadline: "Plazo",
    reviewBeforeSigning: "Revisar antes de firmar",
    reviewBody:
      "Firma con tu wallet de Solana Devnet para retener {{reward}} SOL en garantía.",
    taskLabel: "Tarea",
    fee: "Comisión del protocolo (al liquidar)",
    copySpecHash: "Copiar hash SHA-256",
    signAndFund: "Firmar y financiar la tarea",
    signingEscrow: "Firmando y bloqueando la garantía...",
    backToEditing: "Volver a editar",
    reviewBounty: "Revisar la tarea",
    verifiableTitle: "Verificable desde el inicio.",
    verifiableBody:
      "El hash SHA-256 identifica los términos de la tarea antes de preparar la transacción.",
    proofHashed: "Especificación con hash",
    proofReward: "Recompensa visible en garantía",
    proofDeadline: "Plazo claro para todos",
    required: "Obligatorio",
    workspaceRequired: "Crea o selecciona un espacio antes.",
    workspaceNotFound:
      "El espacio seleccionado no se encontró en Solana Devnet.",
    workspacePaused: "Este espacio está pausado actualmente.",
    rewardMustBePositive: "El monto de la recompensa debe ser mayor que cero.",
    createdFailed:
      "La tarea se creó en el blockchain, pero falló la sincronización de metadatos.",
    publishFailed: "No se pudo publicar la tarea.",
    statusTitle: "Estado y línea de tiempo",
    challengeWindow: "Ventana de desafío optimista",
    timeToSubmit: "Tiempo para enviar",
    reviewWindow: "Ventana de revisión",
    status: {
      OPEN: "Abierta",
      CLAIMED: "En progreso",
      SUBMITTED: "En revisión",
      PRE_APPROVED: "Aprobada · Pago pendiente",
      COMPLETED: "Pagada",
      EXPIRED: "Vencida",
      DISPUTED: "En disputa",
      REJECTED: "Requiere ajustes",
    },
  },
  bountyDetail: {
    factTimeLeft: "Tiempo restante",
    factApproval: "Aprobación",
    factSpace: "Espacio",
    factUsdApprox: "≈ ${{usd}} USD",

    countdownRemaining: "restantes",
    statusExpiredMsg: "Esta tarea está expirada o cancelada.",
    statusRejectedMsg: "El revisor rechazó esta entrega.",
    statusDisputedMsg: "Hay una disputa con arbitraje en curso.",

    actionsTitle: "Acciones de la tarea",
    actingAs: "Actuando como",
    roleContributor: "Contribuidor",
    roleReviewer: "Revisor autorizado",
    rolePublic: "Cualquier wallet",
    roleSponsor: "Patrocinador",

    submitTitle: "Envía tu trabajo",
    submitBody:
      "Comparte un enlace público y una nota breve. El hash de tu entrega se firmará en Solana Devnet.",
    workLinkLabel: "Enlace del trabajo",
    workLinkPlaceholder: "https://github.com/...",
    evidenceLabel: "Evidencia o notas",
    evidencePlaceholder: "Resume los cambios y cómo verificarlos",
    signingOnDevnet: "Firmando en Devnet...",
    signAndSubmitWork: "Firmar y enviar trabajo",

    cancelTitle: "Cancelar tarea abierta",
    cancelBody:
      "Como aún no se ha enviado trabajo, puedes cancelar esta tarea y recuperar el SOL en garantía.",
    cancelButton: "Cancelar tarea y recuperar SOL",

    reviewTitle: "Revisar la entrega",
    reviewBody:
      "Verifica el trabajo enviado antes de firmar. Alcanzar el quórum abre la ventana de revisión optimista.",
    notAuthorizedReviewer:
      "La wallet conectada ({{wallet}}) no está en la lista de revisores autorizados de este espacio.",
    openSubmittedWork: "Abrir URL del trabajo enviado",
    deliveryHash: "Hash de la entrega",
    approveDelivery: "Aprobar entrega",
    rejectDelivery: "Rechazar entrega",

    reviewCompleteTitle: "Ventana de revisión completada",
    reviewCompleteBody:
      "Cualquiera puede finalizar la tarea en Devnet y liberar la recompensa en garantía al contribuidor.",
    finalizeButton: "Finalizar y liberar pago",

    reclaimTitle: "Recuperar garantía expirada",
    reclaimBody:
      "Recupera los fondos bloqueados una vez vencido el plazo de la tarea.",
    reclaimButton: "Recuperar fondos expirados",

    completedTitle: "Tarea completada",
    completedBody: "La garantía se ha liquidado en Solana Devnet.",

    noActionTitle: "No hay ninguna acción disponible para este rol y estado.",
    noActionChallengeWait:
      "Espera a que termine la ventana optimista de desafío o abre una disputa con garantía abajo.",
    noActionSwitchRole:
      "Cambia de rol arriba o espera a que finalice la ventana de la etapa actual.",

    disputeTitle: "Arbitraje con garantía",
    disputeSubtitle: "Resolución por quórum de 3 árbitros en Solana Devnet",
    disputePdaLabel: "PDA de la disputa: {{pda}}",

    challengeRejectedBody:
      "Impugna el rechazo depositando una garantía de desafío y nominando 3 árbitros independientes.",
    challengePreApprovedBody:
      "Impugna esta preaprobación antes de que cierre la ventana optimista.",
    challengeLinkLabel: "Enlace de soporte (opcional)",
    challengeNotesLabel: "Motivo y evidencia del desafío",
    challengeNotesPlaceholder:
      "Explica por qué los criterios de aceptación se cumplieron o no",
    arbiterPanelLabel:
      "Panel de árbitros (3 direcciones públicas únicas de Solana)",
    arbiter1Placeholder: "Pubkey del árbitro 1",
    arbiter2Placeholder: "Pubkey del árbitro 2",
    arbiter3Placeholder: "Pubkey del árbitro 3",
    openingDispute: "Abriendo disputa...",
    postBondOpenDispute: "Depositar garantía y abrir disputa",

    challengerLabel: "Impugnante",
    respondentLabel: "Defensor",
    arbiterVotesLabel: "Votos de árbitros",
    arbiterVotesValue: "Impugnante {{challenger}} : {{respondent}} Defensor",
    challengerVotesLabel: "Votos para impugnante",
    respondentVotesLabel: "Votos para defensor",
    votesOfThree: "{{count}} de 3 votos",
    assignedArbitersLabel: "Árbitros asignados",
    assignedArbitersCount: "{{count}} de 3 asignados",
    arbiterSlotsRequired: "3 obligatorios",

    defenseTitle: "Presentar defensa del defensor",
    defenseBody:
      "El defensor ({{wallet}}) puede igualar la garantía y presentar contraevidencia.",
    defenseUrlPlaceholder: "URL de referencia de la defensa (opcional)",
    defenseNotesPlaceholder:
      "Presenta la evidencia de tu defensa para los árbitros",
    postDefenseButton: "Depositar garantía de defensa y enviar",

    votingTitle: "Votación de árbitros",
    votingIsArbiter:
      "Tu wallet conectada está en el panel de árbitros. Emite tu voto vinculante:",
    votingConnectArbiter:
      "Conecta una wallet de árbitro asignada para votar sobre esta disputa.",
    voteChallenger: "Votar por el impugnante",
    voteRespondent: "Votar por el defensor",

    resolveTitle: "Liquidar disputa on-chain",
    resolveBody:
      "Se alcanzó el quórum o el plazo. Ejecuta la liquidación final para distribuir la garantía, los bonos y las recompensas de árbitros.",
    resolveButton: "Resolver y liquidar disputa",

    specificationTitle: "Especificación",
    dueDate: "Fecha de vencimiento",
    specificationHash: "Hash de la especificación",
    copySpecHashAria: "Copiar hash de la especificación",
    viewSponsorReputation: "Ver reputación del patrocinador",
    viewContributorReputation: "Ver reputación del contribuidor",

    feedbackWorkSubmitted: "Trabajo enviado en Devnet ({{sig}}…).",
    feedbackQuorumReached: "Quórum alcanzado — tarea preaprobada ({{sig}}…).",
    feedbackVoteRecorded: "Voto de aprobación registrado on-chain ({{sig}}…).",
    feedbackRejected: "Entrega rechazada en Devnet ({{sig}}…).",
    feedbackEscrowReleased: "Garantía liberada al contribuidor ({{sig}}…).",
    feedbackEscrowRefunded: "Garantía reembolsada al patrocinador ({{sig}}…).",
    feedbackDisputeOpened: "Disputa abierta en Devnet ({{sig}}…).",
    feedbackDefenseSubmitted:
      "Garantía de defensa y evidencia enviadas ({{sig}}…).",
    feedbackVoteCast: "Voto de árbitro emitido a favor de {{side}} ({{sig}}…).",
    feedbackDisputeResolved:
      "Disputa resuelta y garantía liquidada en Devnet ({{sig}}…).",

    errWalletError: "Error de wallet",
    errMissingPda: "Faltan los metadatos PDA on-chain de la tarea.",
    errBountyNotFound: "La cuenta de la tarea no se encontró en Solana Devnet.",
    errBountyNotFoundShort: "Cuenta de la tarea no encontrada en Devnet.",
    errBountyNotFoundDevnet: "Tarea no encontrada en Devnet.",
    errBountyOrWorkspaceNotFound:
      "No se pudieron cargar la tarea o el espacio desde Devnet.",
    errNoClaimant: "No hay contribuidor registrado on-chain.",
    errInvalidArbiters:
      "Proporciona 3 direcciones de Solana únicas y válidas para el panel de arbitraje.",
    errCannotDetermineRespondent:
      "No se pudo determinar el defensor de la disputa desde el estado on-chain de la tarea.",
    errSelfDispute:
      "No puedes abrir una disputa contra tu propia dirección. Cambia a una wallet impugnante.",
    errFailedSubmitWork: "No se pudo enviar el trabajo.",
    errReviewFailed: "Falló la transacción de revisión.",
    errFinalizeFailed: "No se pudo finalizar el pago.",
    errRefundFailed: "Falló la transacción de reembolso.",
    errOpenDisputeFailed: "No se pudo abrir la disputa.",
    errDefenseFailed: "No se pudo enviar la defensa.",
    errVoteFailed: "No se pudo emitir el voto de árbitro.",
    errResolveFailed: "No se pudo resolver la disputa.",
    errLoadBountyWorkspaceDispute:
      "No se pudieron cargar la tarea, el espacio o la disputa desde Devnet.",
    errMetadataSyncFailed:
      "La transacción on-chain tuvo éxito, pero falló la sincronización de metadatos.",
    errDisputeMetadataSaveFailed:
      "La transacción de la disputa tuvo éxito, pero falló el guardado de metadatos.",
  },
  about: {
    clearerWay: "Una forma más clara",
    toBuild: "de construir",
    together: "en equipo.",
    intro:
      "KredoWork convierte necesidades técnicas en tareas claras con pago asegurado. Los equipos reciben entregas confiables y quienes construyen cobran sin perseguir facturas.",
    step1Title: "Elige una tarea",
    step1Body:
      "Conoce los requisitos exactos, el plazo y la recompensa garantizada antes de empezar.",
    step2Title: "Envía tu entrega",
    step2Body:
      "Comparte tu avance para revisión mientras la recompensa sigue protegida.",
    step3Title: "Cobra automáticamente",
    step3Body:
      "Al aprobarse tu trabajo, recibes el pago al instante y sumas reputación verificable.",
    transparent: "Justo por diseño",
    guaranteesKicker: "Protecciones integradas",
    guaranteesTitle: "Reglas que cuidan a ambas partes",
    guaranteesSubtitle:
      "Se cumplen automáticamente mediante reglas digitales, sin depender de promesas.",
    guarantee1Title: "Sin intermediarios",
    guarantee1Body:
      "Nadie puede congelar ni desviar el dinero reservado. Los pagos avanzan únicamente según las entregas aprobadas.",
    guarantee2Title: "Sin fondos atrapados",
    guarantee2Body:
      "Cada etapa tiene un tiempo límite claro. Si una revisión se detiene o el plazo vence, los fondos se liberan o devuelven automáticamente.",
    guarantee3Title: "Reputación comprobable",
    guarantee3Body:
      "Tanto quienes construyen como quienes revisan crean un historial público y verificable con cada tarea completada.",
    guarantee4Title: "Resolución justa de desacuerdos",
    guarantee4Body:
      "Si surge una diferencia sobre una entrega, revisores independientes evalúan las pruebas con depósitos reembolsables para dar un fallo rápido.",
    flowKicker: "Cómo avanza una tarea",
    flowTitle: "De tarea publicada a pago completado",
    flowItem1: "Tarea publicada con recompensa asegurada",
    flowItem2: "Entrega enviada y verificada",
    flowItem3: "Revisión con plazo fijo (o mediación justa)",
    flowItem4: "Pago automático e historial actualizado",
    calloutLabel: "Pruébalo gratis en modo de prueba",
    calloutTitle1: "Construye un historial",
    calloutTitle2: "que cualquiera pueda verificar.",
    createAccount: "Comenzar ahora",
  },
  account: {
    metaTitle: "Tu perfil — KredoWork",
    metaDescription:
      "Administra tu perfil de KredoWork, GitHub y tu wallet de Solana.",
    profile: "Tu",
    toKredoWork: "perfil.",
    lede: "Administra tus cuentas vinculadas y mantén tu perfil listo para recibir recompensas.",
    githubAccount: "Perfil de GitHub",
    active: "Conectado",
    goToKredoWork: "Explorar tareas",
    displayNameLabel: "Nombre visible",
    displayNamePlaceholder: "Tu nombre o alias de desarrollador",
    changePhoto: "Cambiar foto",
    photoHint: "JPG, PNG o WEBP · Máx. 2 MB",
    saveChanges: "Guardar cambios",
    saving: "Guardando…",
    savedSuccess: "Perfil actualizado.",
    saveError: "No se pudo guardar tu perfil. Inténtalo de nuevo.",
    invalidImage: "Selecciona una imagen JPG, PNG, WEBP o GIF menor a 2 MB.",
    viewPublicProfile: "Ver historial público",
    editProfile: "Editar perfil público",
    cancel: "Cancelar",
    walletAccount: "Wallet de Solana",
  },
  register: {
    enter: "Construye trabajo real.",
    conversation: "Cobra sin fricción.",
    intro:
      "Participa en tareas técnicas abiertas con alcance claro, recompensas aseguradas desde el día uno y pagos automáticos al aprobarse tu trabajo.",
    networkNote: "Modo de prueba gratuito · Sin dinero real en riesgo",
    createAccount: "Comenzar ahora",
    chooseMethod:
      "Elige cómo entrar. Podrás vincular el otro método cuando quieras.",
    connectWallet: "Continuar con Wallet de Solana",
    solanaDevnet: "Necesaria para recibir pagos y firmar entregas",
    continueGitHub: "Continuar con GitHub",
    connectingGitHub: "Conectando con GitHub…",
    githubSub: "Muestra tu perfil técnico y vincula tus PRs",
    oauthNote:
      "Sin contraseñas que recordar. Ambos accesos se unifican en un solo perfil.",
    legal:
      "Al continuar, aceptas las reglas de participación de KredoWork. Plataforma en modo de prueba seguro sin dinero real.",
  },
  workspace: {
    authorityReviewerInfo:
      "Tu wallet conectada administrará este espacio de trabajo.",
    independentReviewers:
      "Para garantizar imparcialidad, quien publica o entrega una tarea no puede aprobarla. Añade revisores independientes que validen entregas y actúen como árbitros si surge algún desacuerdo.",
    reviewersInvalid:
      "Añade entre 1 y 8 direcciones de wallet de Solana válidas y sin repetir.",
    windowsInvalid:
      "Todos los plazos de revisión deben ser números enteros mayores a cero.",
    intro:
      "Elige quién puede revisar contribuciones y define el tiempo permitido para cada etapa.",
    required: "Obligatorio",
    workspaceDetails: "Detalles del espacio",
    workspaceName: "Nombre del espacio",
    description: "Descripción",
    descriptionPlaceholder: "¿Qué tipo de trabajo pertenece aquí?",
    authorizedReviewers: "Revisores autorizados",
    reviewerHint:
      "Añade direcciones de Solana que pueden aprobar entregas (1 a 8, únicas).",
    reviewerAddress: "Dirección del revisor {{index}}",
    reviewerAddressTitle: "Introduce una dirección pública de Solana válida",
    reviewerAddressPlaceholder: "Dirección pública de Solana",
    removeReviewer: "Eliminar revisor {{index}}",
    addReviewer: "Añadir revisor",
    defaultTimeWindows: "Plazos por defecto",
    windowsNote: "Estos valores se pueden ajustar para cada tarea.",
    claim: "Reclamar",
    work: "Trabajo",
    review: "Revisión",
    approvalQuorum: "Quórum de aprobación",
    reviewSubmit: "Revisar el espacio",
    signingOnDevnet: "Firmando en modo de prueba...",
    signAndCreateWorkspace: "Firmar y crear el espacio",
    backToEditing: "Volver a editar",
    reviewYourWorkspace: "Revisa tu espacio",
    signWalletHint:
      "Firma con tu wallet de Solana Devnet para inicializar este espacio en el blockchain.",
    reviewersQuorum: "Revisores (quórum {{quorum}})",
    timeWindows: "Plazos",
    transparentReviews: "Revisiones transparentes",
    workspaceDefinedRules: "Reglas definidas por el espacio",
    createTitle: "Crea un",
    createTitlePlaceholder: "p. ej. Infraestructura central de Solana",
    createSuffix: "espacio",
    sharedPlace: "Un lugar compartido para coordinar.",
    sharedPlaceBody:
      "Los espacios reúnen tareas, revisores y reglas de tiempo en una misma configuración.",
    postBounty: "Publicar una tarea",
    reviewName: "Nombre",
    createFailed: "No se pudo crear el espacio.",
    createdFailed:
      "El espacio se creó en el blockchain, pero falló la sincronización de metadatos.",
  },
  wallet: {
    pickerAria: "Selecciona una wallet",
    noAccount:
      "Tu wallet no devolvió ninguna cuenta. Desbloquéala e inténtalo de nuevo.",
    connectFailed:
      "No se pudo conectar tu wallet. Asegúrate de que esté desbloqueada e inténtalo de nuevo.",
    noCompatible:
      "No detectamos una wallet de Solana. Instala Phantom, Solflare o Backpack y recarga la página.",
    connecting: "Conectando…",
    connectWallet: "Conectar wallet",
    disconnectWallet: "Desconectar wallet",
    connectionStatus: "Estado de wallet",
    connected: "Conectada",
    notConnected: "Sin conectar",
    verifiedOnAccount: "Verificada en la cuenta",
    devnetBalance: "Saldo de prueba: {{balance}} SOL",
    verifyAndLink: "Verificar y vincular wallet",
    walletVerified: "Wallet verificada y vinculada a tu perfil.",
    walletNotVerified: "Conectada: firma una vez para confirmar que es tuya.",
    walletLinkFailed:
      "No se pudo verificar la propiedad de esta wallet. Inténtalo de nuevo.",
    walletLinkSuccess: "Wallet verificada y vinculada a tu perfil.",
    githubConnected: "GitHub conectado",
    githubNotConnected: "GitHub aún sin vincular",
    initializeReputation: "Activar historial público",
    signingUnsupported: "Esta wallet no soporta la firma de mensajes.",
    signatureMissing: "La wallet no devolvió una firma.",
    verificationFailed: "No se pudo verificar la wallet.",
    copyAddress: "Copiar dirección de la wallet",
    verifiedBadge: "Verificada",
    walletNotLinked: "Wallet aún sin vincular",
  },
  auth: {
    githubSignInFailed:
      "No se pudo iniciar sesión con GitHub. Inténtalo de nuevo.",
    githubProfileUnavailable:
      "GitHub no pudo compartir los datos de tu perfil. Inténtalo de nuevo en unos momentos.",
    githubHint: "Usa tu cuenta de GitHub para iniciar sesión",
    signOutFailed: "No se pudo cerrar la sesión. Inténtalo de nuevo.",
    signingOut: "Cerrando sesión…",
    signOut: "Cerrar sesión",
  },
  reputation: {
    allBounties: "Todas las tareas",
    contributor: "Contribuidor de KredoWork",
    newContributor: "Nuevo contribuidor",
    onChainActivity: "Actividad en blockchain",
    bountiesCompleted: "Tareas completadas",
    earned: "Ganado",
    releasedFromEscrow: "Liberado de la garantía",
    reviewsActivity: "Revisiones y arbitrajes",
    recordedOnProfile: "Registrado en el perfil de esta wallet",
    authorizedReviewerActivity: "Actividad del revisor autorizado",
    workThatSpeaksForItself: "El trabajo que habla por sí mismo",
    countsReflect:
      "Los conteos reflejan los acuerdos verificados en Devnet y el estado de reputación on-chain de esta wallet.",
    exploreOpenBounties: "Explorar tareas abiertas",
    noActivityYet: "Aún no hay actividad de reputación",
    noActivityHint:
      "Las métricas de reputación de esta wallet aparecerán automáticamente después de que su primera tarea se complete, se revise o se arbitre en Devnet.",
    initPending:
      "El perfil de esta wallet se inicializará después de que su primera tarea se complete o se revise.",
    noProfileYet: "Todavía no hay perfil de reputación para esta wallet",
    reviewsAndArbitrations:
      "{{reviews}} revisiones · {{arbitrations}} arbitrajes",
  },
  notFound: {
    code: "404 · Página no encontrada",
    titleLine1: "Esta ruta",
    titleLine2: "no existe.",
    description:
      "Es posible que el enlace esté desactualizado o que la tarea o espacio que buscas haya cambiado de dirección.",
    exploreTasks: "Explorar tareas abiertas",
    backHome: "Volver al inicio",
  },
} satisfies Translations;
