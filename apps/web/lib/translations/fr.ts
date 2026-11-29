import type { Translations } from "./types";

export const fr = {
  common: {
    appName: "KredoWork",
    changeLanguage: "Langue",
    navAria: "Navigation principale",
    solanaDevnet: "Mode test · Solana",
    devnetNote:
      "Plateforme en mode de test sécurisé avec des jetons fictifs sans valeur monétaire réelle.",
    backHome: "Retour à l’accueil",
    openMenu: "Ouvrir le menu",
    closeMenu: "Fermer le menu",
    footerNavAria: "Navigation du pied de page",
    builtOnSolana: "Propulsé par Solana · Mode test",
    openCoordination: "Périmètre clair. Paiements garantis.",
    builtForMaintainers:
      "Conçu pour les builders et les équipes qui publient du logiciel open source.",
    brandHome: "Accueil KredoWork",
    loadingTasks: "Chargement des tâches",
    loadingProfile: "Chargement du profil",
  },
  languages: {
    english: "Anglais",
    spanish: "Espagnol",
    french: "Français",
  },
  nav: {
    about: "Comment ça marche",
    bounties: "Explorer les missions",
    register: "Commencer",
    accountAccess: "Se connecter / S’inscrire",
    account: "Compte",
    home: "Accueil",
    newBounty: "Nouvelle mission",
    newWorkspace: "Nouvel espace",
    workspaces: "Espaces",
  },
  home: {
    workOpen: "Le bon travail",
    deserves: "mérite",
    rewards: "un paiement sûr.",
    reward: "Récompense",
    workflowAria: "Comment KredoWork fonctionne",
    bottomAria: "En savoir plus sur la plateforme",
    lede: "KredoWork connecte les équipes qui ont besoin de travaux avec des builders capables de livrer. Chaque mission commence par des exigences claires, des récompenses bloquées dès le départ et des paiements automatiques une fois l’approbation faite — sans intermédiaire.",
    createAccount: "Commencer à construire",
    learnMore: "Voir comment ça marche",
    devnetTrust:
      "Essayez-le sans risque en mode test — zéro argent réel requis.",
    bottomLabel: "Une façon plus juste de travailler",
    bottomStrong:
      "Objectifs clairs dès le départ. Paiement automatique à la livraison.",
    bottomHowItWorks: "Comment ça marche",
    bottomOpenTasks: "Parcourir les missions ouvertes",
    trustCaption: "Chaque livraison compte.",
    taskScopeLabel: "livrables clairs",
    reviewByCommunity: "revue par la communauté",
    escrowStatus: "récompense bloquée dès le départ",
    workDefined:
      "Exigences, délais et paiement sont définis avant même d’écrire une ligne de code.",
    fundsEscrowed:
      "La récompense est réservée en toute sécurité dès le premier jour jusqu’à la revue de votre livraison.",
    communityReviewed:
      "Les revues ont un délai fixe et, une fois approuvée, la récompense se libère automatiquement.",
    createWorkspace: "Créer un espace",

    guaranteeCustodyLabel: "Modèle de garde",
    guaranteeCustodyTitle: "0 clé maître d'admin",
    guaranteeCustodyBody:
      "Les fonds vivent dans des PDA de missions isolés, gouvernés strictement par les règles de l'espace.",

    guaranteeDisputeLabel: "Résolution des litiges",
    guaranteeDisputeTitle: "Panel cautionné 2 sur 3",
    guaranteeDisputeBody:
      "Les cautions économiques de contestation et de défense dissuadent les litiges abusifs sur Devnet.",

    guaranteeActivityLabel: "Activité en direct sur Devnet",
    guaranteeActivityFallbackTitle: "15 instructions on-chain",
    guaranteeActivityFallbackBody:
      "Vérifié par plus de 70 tests d'intégration LiteSVM et un indexage d'événements en temps réel.",
    guaranteeActivityLiveTitle: "{{open}} ouvertes · {{settled}} réglées",
    guaranteeActivityLiveBody:
      "{{sol}} SOL actuellement suivis sur les espaces.",

    guaranteeIdentityLabel: "Identité et preuve",
    guaranteeIdentityTitle: "Réputation portable",
    guaranteeIdentityBody:
      "Chaque paiement, revue et arbitrage construit un historique de wallet vérifiable.",

    howItWorksKicker: "Comment ça marche",
    deterministicTitle: "Séquestre déterministe du commit au paiement",
    browseLiveTasks: "Voir les missions actives",

    lifecycleLockTitle: "Verrouiller la récompense et le hash SHA-256",
    lifecycleLockBody:
      "Les sponsors configurent un espace avec des quorums de réviseurs personnalisés et verrouillent du SOL dans un coffre PDA isolé avant le début du travail.",
    lifecycleSubmitTitle: "Soumettre et ancrer la livraison",
    lifecycleSubmitBody:
      "Les contributeurs livrent le code et ouvrent une pull request. KredoWork hashe la livraison côté client et ancre le digest sur Solana Devnet.",
    lifecycleReviewTitle: "Revue par quorum et fenêtre de contestation",
    lifecycleReviewBody:
      "Les réviseurs autorisés valident on-chain. Atteindre le quorum ouvre une fenêtre optimiste transparente où chacun peut contester une approbation invalide.",
    lifecycleSettleTitle: "Règlement sans permission",
    lifecycleSettleBody:
      "Une fois la fenêtre de contestation close sans opposition, n'importe quel wallet peut exécuter le paiement final—libérant le SOL en séquestre et mettant à jour la réputation on-chain.",

    gameTheoryBadge: "Sécurité issue de la théorie des jeux",
    bondedArbitrationTitle:
      "Approbations optimistes adossées à un arbitrage cautionné",
    bondedArbitrationBody:
      "Contrairement aux contrats d'escrow simples où le sponsor peut retenir les fonds ou un serveur compromis peut vider les récompenses, KredoWork applique une responsabilité symétrique on-chain.",
    bondedArbitrationBullet1:
      "Contestez les rejets injustes ou les pré-approbations automatiques avant que les fonds ne quittent le séquestre.",
    bondedArbitrationBullet2:
      "Trois arbitres indépendants votent on-chain avec un règlement à majorité 2 sur 3 et une réduction automatique des cautions.",
    bondedArbitrationBullet3:
      "La finalisation sans permission garantit que les contributeurs peuvent réclamer leur paiement sans attendre l'intervention du sponsor.",

    verifiableBadge: "Infrastructure vérifiable",
    builtOnSolanaAnchorTitle: "Construit nativement sur Solana et Anchor",
    builtOnSolanaAnchorBody:
      "Inspectez le programme Anchor en direct sur Devnet, connectez n'importe quel fournisseur Wallet Standard et construisez une réputation portable entre espaces open-source.",

    devnetProgramIdLabel: "ID du programme Devnet",
    solanaExplorer: "Explorateur Solana",
    connectWalletToStart: "Connectez votre wallet pour commencer",
  },
  bounties: {
    title: "Missions ouvertes.",
    updated: "Actif en mode de test",
    filterLabel: "Filtrer par statut",
    searchAria: "Rechercher des missions",
    searchPlaceholder: "Rechercher une mission ou un espace",
    listHeadTask: "Mission / espace",
    listHeadEscrow: "Récompense",
    listHeadDeadline: "Échéance",
    listHeadApproval: "Revue",
    listHeadSpec: "Brief",
    vaultLocked: "réservée dès le départ",
    daysRemaining: "{{days}} jours restants",
    finished: "Clôturée",
    copyHash: "Copier le code de vérification {{hash}}",
    viewBounty: "Voir {{title}}",
    emptyTitleQuery: "Aucune mission correspondante trouvée.",
    emptyNone: "Aucune mission en statut «{{status}}» pour le moment.",
    emptySubQuery: "Essaie un autre mot-clé ou un autre espace de travail.",
    emptyDisputed:
      "Les livraisons en litige qui nécessitent une revue apparaîtront ici.",
    emptyDefault:
      "Consulte les autres onglets pour trouver des missions disponibles.",
    emptyButton: "Voir les missions ouvertes",
    showing: "Affichage de {{from}} sur {{to}} missions",
    tasks: "missions",
    proofOpen: "Règles transparentes",
    proofTasks: "livraisons vérifiées",
    proofNoMasterKey: "Sans intermédiaire",
    proofEscrow: "Récompenses protégées",
    proofAria: "Garanties de la plateforme",
    footerBuilt: "Conçu sur Solana",
    clearSearch: "Effacer la recherche",
    createTitle: "Travail clair.",
    createLede:
      "Définissez la mission, comment elle sera vérifiée et la récompense mise en escrow.",
    createImpact: "Impact réel",
    noWorkspacesTitle: "Aucun espace de travail pour l’instant",
    noWorkspacesBody:
      "Chaque mission appartient à un espace qui définit ses réviseurs et ses règles de dispute. Créez votre premier espace sur Devnet pour publier une mission.",
    createWorkspace: "Créer un espace",
    defineWork: "Définir le travail",
    taskTitle: "Titre de la mission",
    taskTitlePlaceholder: "p. ex. Ajouter des alertes de disponibilité RPC",
    workspaceLabel: "Espace",
    summary: "Résumé",
    summaryPlaceholder: "Contexte et périmètre de la mission",
    acceptanceCriteria: "Critères d’acceptation",
    acceptanceHint:
      "Utilisé pour créer une empreinte SHA-256 de la spécification.",
    acceptancePlaceholder:
      "Décris comment le résultat sera vérifié\nUn critère par ligne",
    specHashLong: "Empreinte SHA-256 de la spécification",
    specHash: "Hash de la spécification",
    specHashPending:
      "Ajoutez un titre, un résumé et des critères pour calculer l’empreinte",
    rewardAndDeadline: "Récompense et échéance",
    rewardInEscrow: "Récompense en escrow",
    deadline: "Échéance",
    reviewBeforeSigning: "Vérifier avant de signer",
    reviewBody:
      "Signez avec votre wallet Solana Devnet pour bloquer {{reward}} SOL en escrow.",
    taskLabel: "Mission",
    fee: "Frais du protocole (au règlement)",
    copySpecHash: "Copier l’empreinte SHA-256",
    signAndFund: "Signer et financer la mission",
    signingEscrow: "Signature et mise en escrow…",
    backToEditing: "Retour à la modification",
    reviewBounty: "Vérifier la mission",
    verifiableTitle: "Vérifiable dès le début.",
    verifiableBody:
      "L’empreinte SHA-256 identifie les termes de la mission avant la préparation de la transaction.",
    proofHashed: "Spécification hachée",
    proofReward: "Récompense visible en escrow",
    proofDeadline: "Échéance claire pour tous",
    required: "Obligatoire",
    workspaceRequired: "Créez ou sélectionnez un espace d’abord.",
    workspaceNotFound:
      "L’espace sélectionné est introuvable sur Solana Devnet.",
    workspacePaused: "Cet espace est actuellement en pause.",
    rewardMustBePositive:
      "Le montant de la récompense doit être supérieur à zéro.",
    createdFailed:
      "La mission a été créée on-chain, mais la sauvegarde des métadonnées a échoué.",
    publishFailed: "Échec de la publication de la mission.",
    statusTitle: "Statut et chronologie",
    challengeWindow: "Fenêtre de défi optimiste",
    timeToSubmit: "Temps avant de soumettre",
    reviewWindow: "Fenêtre de revue",
    status: {
      OPEN: "Ouverte",
      CLAIMED: "En cours",
      SUBMITTED: "En revue",
      PRE_APPROVED: "Approuvée · Paiement en attente",
      COMPLETED: "Payée",
      EXPIRED: "Expirée",
      DISPUTED: "En litige",
      REJECTED: "À ajuster",
    },
  },
  bountyDetail: {
    factTimeLeft: "Temps restant",
    factApproval: "Approbation",
    factSpace: "Espace",
    factUsdApprox: "≈ {{usd}} $ US",

    countdownRemaining: "restants",
    statusExpiredMsg: "Cette mission est expirée ou annulée.",
    statusRejectedMsg: "Le réviseur a refusé cette livraison.",
    statusDisputedMsg: "Une résolution de litige cautionnée est en cours.",

    actionsTitle: "Actions de la mission",
    actingAs: "Agir en tant que",
    roleContributor: "Contributeur",
    roleReviewer: "Réviseur autorisé",
    rolePublic: "N'importe quel wallet",
    roleSponsor: "Sponsor",

    submitTitle: "Soumettez votre travail",
    submitBody:
      "Partagez un lien public et une courte note. Le hash de votre livraison sera signé sur Solana Devnet.",
    workLinkLabel: "Lien du travail",
    workLinkPlaceholder: "https://github.com/...",
    evidenceLabel: "Preuves ou notes",
    evidencePlaceholder: "Résumez les changements et comment les vérifier",
    signingOnDevnet: "Signature sur Devnet...",
    signAndSubmitWork: "Signer et soumettre le travail",

    cancelTitle: "Annuler la mission ouverte",
    cancelBody:
      "Comme aucun travail n'a encore été soumis, vous pouvez annuler cette mission et récupérer le SOL en séquestre.",
    cancelButton: "Annuler la mission et récupérer le SOL",

    reviewTitle: "Examiner la livraison",
    reviewBody:
      "Vérifiez le travail soumis avant de signer. Atteindre le quorum ouvre la fenêtre de revue optimiste.",
    notAuthorizedReviewer:
      "Le wallet connecté ({{wallet}}) ne figure pas dans la liste des réviseurs autorisés de cet espace.",
    openSubmittedWork: "Ouvrir l'URL du travail soumis",
    deliveryHash: "Hash de la livraison",
    approveDelivery: "Approuver la livraison",
    rejectDelivery: "Refuser la livraison",

    reviewCompleteTitle: "Fenêtre de revue terminée",
    reviewCompleteBody:
      "N'importe qui peut finaliser la mission sur Devnet et libérer la récompense en séquestre au contributeur.",
    finalizeButton: "Finaliser et libérer le paiement",

    reclaimTitle: "Récupérer le séquestre expiré",
    reclaimBody:
      "Récupérez les fonds verrouillés une fois la date limite de la mission dépassée.",
    reclaimButton: "Récupérer les fonds expirés",

    completedTitle: "Mission terminée",
    completedBody: "Le séquestre a été réglé sur Solana Devnet.",

    noActionTitle: "Aucune action n'est disponible pour ce rôle et ce statut.",
    noActionChallengeWait:
      "Attendez la fin de la fenêtre de contestation optimiste ou ouvrez un litige cautionné ci-dessous.",
    noActionSwitchRole:
      "Changez de rôle ci-dessus ou attendez la fin de la fenêtre de l'étape en cours.",

    disputeTitle: "Arbitrage cautionné",
    disputeSubtitle: "Résolution par quorum de 3 arbitres sur Solana Devnet",
    disputePdaLabel: "PDA du litige : {{pda}}",

    challengeRejectedBody:
      "Contestez le rejet en déposant une caution de contestation et en nommant 3 arbitres indépendants.",
    challengePreApprovedBody:
      "Contestez cette pré-approbation avant la fermeture de la fenêtre optimiste.",
    challengeLinkLabel: "Lien justificatif (facultatif)",
    challengeNotesLabel: "Motif et preuves de la contestation",
    challengeNotesPlaceholder:
      "Expliquez pourquoi les critères d'acceptation ont été respectés ou non",
    arbiterPanelLabel: "Panel d'arbitres (3 adresses publiques Solana uniques)",
    arbiter1Placeholder: "Pubkey de l'arbitre 1",
    arbiter2Placeholder: "Pubkey de l'arbitre 2",
    arbiter3Placeholder: "Pubkey de l'arbitre 3",
    openingDispute: "Ouverture du litige...",
    postBondOpenDispute: "Déposer la caution et ouvrir le litige",

    challengerLabel: "Contestataire",
    respondentLabel: "Défendeur",
    arbiterVotesLabel: "Votes des arbitres",
    arbiterVotesValue:
      "Contestataire {{challenger}} : {{respondent}} Défendeur",
    challengerVotesLabel: "Votes pour le contestataire",
    respondentVotesLabel: "Votes pour le défendeur",
    votesOfThree: "{{count}} sur 3 votes",
    assignedArbitersLabel: "Arbitres assignés",
    assignedArbitersCount: "{{count}} sur 3 assignés",
    arbiterSlotsRequired: "3 obligatoires",

    defenseTitle: "Soumettre la défense du défendeur",
    defenseBody:
      "Le défendeur ({{wallet}}) peut égaler la caution et soumettre des contre-preuves.",
    defenseUrlPlaceholder: "URL de référence pour la défense (facultatif)",
    defenseNotesPlaceholder: "Présentez vos preuves de défense aux arbitres",
    postDefenseButton: "Déposer la caution de défense et soumettre",

    votingTitle: "Vote des arbitres",
    votingIsArbiter:
      "Votre wallet connecté fait partie du panel d'arbitres. Exprimez votre vote contraignant :",
    votingConnectArbiter:
      "Connectez un wallet d'arbitre assigné pour voter sur ce litige.",
    voteChallenger: "Voter pour le contestataire",
    voteRespondent: "Voter pour le défendeur",

    resolveTitle: "Régler le litige on-chain",
    resolveBody:
      "Quorum ou délai atteint. Exécutez le règlement final pour distribuer le séquestre, les cautions et les récompenses des arbitres.",
    resolveButton: "Résoudre et régler le litige",

    specificationTitle: "Spécification",
    dueDate: "Date d'échéance",
    specificationHash: "Hash de la spécification",
    copySpecHashAria: "Copier le hash de la spécification",
    viewSponsorReputation: "Voir la réputation du sponsor",
    viewContributorReputation: "Voir la réputation du contributeur",

    feedbackWorkSubmitted: "Travail soumis sur Devnet ({{sig}}…).",
    feedbackQuorumReached: "Quorum atteint — mission pré-approuvée ({{sig}}…).",
    feedbackVoteRecorded: "Vote d'approbation enregistré on-chain ({{sig}}…).",
    feedbackRejected: "Livraison refusée sur Devnet ({{sig}}…).",
    feedbackEscrowReleased: "Séquestre libéré au contributeur ({{sig}}…).",
    feedbackEscrowRefunded: "Séquestre remboursé au sponsor ({{sig}}…).",
    feedbackDisputeOpened: "Litige ouvert sur Devnet ({{sig}}…).",
    feedbackDefenseSubmitted:
      "Caution de défense et preuves soumises ({{sig}}…).",
    feedbackVoteCast:
      "Vote d'arbitre exprimé en faveur de {{side}} ({{sig}}…).",
    feedbackDisputeResolved:
      "Litige résolu et séquestre réglé sur Devnet ({{sig}}…).",

    errWalletError: "Erreur de wallet",
    errMissingPda: "Métadonnées PDA on-chain de la mission manquantes.",
    errBountyNotFound:
      "Le compte de la mission est introuvable sur Solana Devnet.",
    errBountyNotFoundShort: "Compte de la mission introuvable sur Devnet.",
    errBountyNotFoundDevnet: "Mission introuvable sur Devnet.",
    errBountyOrWorkspaceNotFound:
      "Impossible de charger la mission ou l'espace depuis Devnet.",
    errNoClaimant: "Aucun contributeur enregistré on-chain pour cette mission.",
    errInvalidArbiters:
      "Fournissez 3 adresses Solana uniques et valides pour le panel d'arbitrage.",
    errCannotDetermineRespondent:
      "Impossible de déterminer le défendeur du litige à partir de l'état on-chain de la mission.",
    errSelfDispute:
      "Vous ne pouvez pas ouvrir un litige contre votre propre adresse. Changez pour un wallet contestataire.",
    errFailedSubmitWork: "Échec de la soumission du travail.",
    errReviewFailed: "La transaction de revue a échoué.",
    errFinalizeFailed: "Échec de la finalisation du paiement.",
    errRefundFailed: "La transaction de remboursement a échoué.",
    errOpenDisputeFailed: "Échec de l'ouverture du litige.",
    errDefenseFailed: "Échec de la soumission de la défense.",
    errVoteFailed: "Échec de l'expression du vote d'arbitre.",
    errResolveFailed: "Échec de la résolution du litige.",
    errLoadBountyWorkspaceDispute:
      "Impossible de charger la mission, l'espace ou le litige depuis Devnet.",
    errMetadataSyncFailed:
      "La transaction on-chain a réussi, mais la synchronisation des métadonnées a échoué.",
    errDisputeMetadataSaveFailed:
      "La transaction du litige a réussi, mais l'enregistrement des métadonnées a échoué.",
  },
  about: {
    clearerWay: "Une façon plus simple",
    toBuild: "de publier",
    together: "ensemble.",
    intro:
      "KredoWork transforme le travail technique en missions claires et financées. Les équipes obtiennent des livraisons fiables et les contributeurs sont payés sans courir après les factures.",
    step1Title: "Choisir une mission",
    step1Body:
      "Voir les exigences exactes, le délai et la récompense garantie avant de commencer.",
    step2Title: "Soumettre votre travail",
    step2Body:
      "Partager votre livraison pour revue pendant que la récompense reste réservée en toute sécurité.",
    step3Title: "Être payé automatiquement",
    step3Body:
      "Une fois approuvée, la récompense est payable et votre historique public de confiance grandit.",
    transparent: "Équitable par conception",
    guaranteesKicker: "Protections intégrées",
    guaranteesTitle: "Des règles qui protègent les deux parties",
    guaranteesSubtitle:
      "Appliquées automatiquement par la plateforme — jamais laissées à la confiance seule.",
    guarantee1Title: "Sans intermédiaire",
    guarantee1Body:
      "Aucune personne ne peut geler ou détourner les fonds réservés. L’argent avance strictement selon les jalons convenus.",
    guarantee2Title: "Aucun fonds bloqué",
    guarantee2Body:
      "Chaque étape a un délai clair. Si une revue s’achève ou si une mission expire, les fonds sont relâchés ou remboursés automatiquement.",
    guarantee3Title: "Réputation acquise",
    guarantee3Body:
      "Builders et réviseurs construisent tous deux un historique public et infalsifiable à chaque mission terminée.",
    guarantee4Title: "Résolution équitable des litiges",
    guarantee4Body:
      "Si un désaccord surgit, des réviseurs indépendants interviennent avec des cautions remboursables pour garantir un résultat rapide et juste.",
    flowKicker: "Comment une mission avance",
    flowTitle: "De la mission financée à la payout finalisée",
    flowItem1: "Mission publiée avec la récompense réservée dès le départ",
    flowItem2: "Travail livré et vérifié",
    flowItem3: "Revue chronométrée (avec option de litige équitable)",
    flowItem4: "Paiement automatique et réputation mise à jour",
    calloutLabel: "Essayez gratuitement en mode test",
    calloutTitle1: "Construire un historique",
    calloutTitle2: "que tout le monde peut vérifier.",
    createAccount: "Commencer",
  },
  account: {
    metaTitle: "Votre profil — KredoWork",
    metaDescription: "Gérez votre profil KredoWork, GitHub et wallet Solana.",
    profile: "Votre",
    toKredoWork: "profil.",
    lede: "Gérez vos comptes connectés et gardez votre profil de builder prêt à recevoir des récompenses.",
    githubAccount: "Profil GitHub",
    active: "Connecté",
    goToKredoWork: "Explorer les missions",
    displayNameLabel: "Nom affiché",
    displayNamePlaceholder: "Votre nom ou pseudo de builder",
    changePhoto: "Changer la photo",
    photoHint: "JPG, PNG ou WEBP · Max 2 Mo",
    saveChanges: "Enregistrer les modifications",
    saving: "Enregistrement…",
    savedSuccess: "Profil mis à jour.",
    saveError: "Impossible d’enregistrer votre profil. Veuillez réessayer.",
    invalidImage:
      "Veuillez choisir une image JPG, PNG, WEBP ou GIF de moins de 2 Mo.",
    viewPublicProfile: "Voir l’historique public",
    editProfile: "Modifier le profil public",
    cancel: "Annuler",
    walletAccount: "Portefeuille Solana",
  },
  register: {
    enter: "Construis de vrai travail.",
    conversation: "Sois payé équitablement.",
    intro:
      "Rejoins des missions techniques ouvertes avec des exigences claires, des récompenses bloquées dès le départ et des paiements automatiques une fois ton travail approuvé.",
    networkNote:
      "Mode bac à sable gratuit · Jetons de test uniquement, zéro risque financier",
    createAccount: "Commencer",
    chooseMethod:
      "Choisis comment entrer. Tu pourras lier l’autre méthode quand tu veux.",
    connectWallet: "Continuer avec un wallet Solana",
    solanaDevnet:
      "Nécessaire pour recevoir des récompenses et signer les livraisons",
    continueGitHub: "Continuer avec GitHub",
    connectingGitHub: "Connexion à GitHub…",
    githubSub: "Montre ton profil développeur et lie tes pull requests",
    oauthNote:
      "Pas de mot de passe à retenir. Les deux comptes fusionnent en un profil unifié.",
    legal:
      "En continuant, tu acceptes les règles de participation de KredoWork. Actuellement en mode de test sécurisé sans argent réel.",
  },
  workspace: {
    authorityReviewerInfo: "Ton wallet connecté gérera cet espace de travail.",
    independentReviewers:
      "Pour garder les revues équitables, les créateurs ne peuvent pas approuver leurs propres livraisons. Ajoute des réviseurs indépendants qui approuveront les soumissions et interviendront en cas de litige.",
    reviewersInvalid:
      "Ajoute entre 1 et 8 adresses de wallet Solana uniques et valides.",
    windowsInvalid:
      "Toutes les fenêtres de revue et de défi doivent être des nombres entiers positifs.",
    intro:
      "Choisissez qui peut revoir les contributions et définissez le temps autorisé pour chaque étape.",
    required: "Obligatoire",
    workspaceDetails: "Détails de l’espace",
    workspaceName: "Nom de l’espace",
    description: "Description",
    descriptionPlaceholder: "Quel genre de travail a-t-il sa place ici ?",
    authorizedReviewers: "Réviseurs autorisés",
    reviewerHint:
      "Ajoute des adresses Solana qui peuvent approuver les soumissions (1 à 8, uniques).",
    reviewerAddress: "Adresse du réviseur {{index}}",
    reviewerAddressTitle: "Saisir une adresse publique Solana valide",
    reviewerAddressPlaceholder: "Adresse publique Solana",
    removeReviewer: "Retirer le réviseur {{index}}",
    addReviewer: "Ajouter un réviseur",
    defaultTimeWindows: "Plages de temps par défaut",
    windowsNote: "Ces valeurs peuvent être ajustées pour chaque mission.",
    claim: "Réclamer",
    work: "Travail",
    review: "Revue",
    approvalQuorum: "Quorum d’approbation",
    reviewSubmit: "Vérifier l’espace",
    signingOnDevnet: "Signature sur Devnet…",
    signAndCreateWorkspace: "Signer et créer l’espace",
    backToEditing: "Retour à la modification",
    reviewYourWorkspace: "Vérifie ton espace",
    signWalletHint:
      "Signe avec ton wallet Solana Devnet pour initialiser cet espace on-chain.",
    reviewersQuorum: "Réviseurs (quorum {{quorum}})",
    timeWindows: "Plages de temps",
    transparentReviews: "Revues transparentes",
    workspaceDefinedRules: "Règles définies par l’espace",
    createTitle: "Crée un",
    createTitlePlaceholder: "p. ex. Infrastructure centrale Solana",
    createSuffix: "espace",
    sharedPlace: "Un lieu partagé pour coordonner.",
    sharedPlaceBody:
      "Les espaces réunissent missions, réviseurs et règles de temps dans une même configuration.",
    postBounty: "Publier une mission",
    reviewName: "Nom",
    createFailed: "Échec de la création de l’espace.",
    createdFailed:
      "L’espace a été créé on-chain, mais la sauvegarde des métadonnées a échoué.",
  },
  wallet: {
    pickerAria: "Sélectionner un wallet",
    noAccount:
      "Ton wallet n’a pas renvoyé de compte. Déverrouille-le et réessaie.",
    connectFailed:
      "Impossible de connecter ton wallet. Assure-toi qu’il est déverrouillé et réessaie.",
    noCompatible:
      "Aucun wallet Solana détecté. Installe Phantom, Solflare ou Backpack et recharge la page.",
    connecting: "Connexion…",
    connectWallet: "Connecter le wallet",
    disconnectWallet: "Déconnecter le wallet",
    connectionStatus: "État du wallet",
    connected: "Connecté",
    notConnected: "Non connecté",
    verifiedOnAccount: "Vérifié sur le compte",
    devnetBalance: "Solde de test : {{balance}} SOL",
    verifyAndLink: "Vérifier et lier le wallet",
    walletVerified: "Wallet vérifié et lié à ton profil.",
    walletNotVerified: "Connecté — signe une fois pour vérifier la propriété.",
    walletLinkFailed:
      "Impossible de vérifier la propriété de ce wallet. Réessaie.",
    walletLinkSuccess: "Wallet vérifié et lié à ton profil.",
    githubConnected: "GitHub connecté",
    githubNotConnected: "GitHub pas encore lié",
    initializeReputation: "Activer l’historique public",
    signingUnsupported:
      "Ce wallet ne prend pas en charge la signature de messages.",
    signatureMissing: "Le wallet n’a pas renvoyé de signature.",
    verificationFailed: "Échec de la vérification du wallet.",
    copyAddress: "Copier l’adresse du wallet",
    verifiedBadge: "Vérifiée",
    walletNotLinked: "Wallet pas encore associé",
  },
  auth: {
    githubSignInFailed:
      "Impossible de se connecter avec GitHub. Veuillez réessayer.",
    githubProfileUnavailable:
      "GitHub n’a pas partagé les détails de ton profil. Réessaie dans un instant.",
    githubHint: "Utilise ton compte GitHub pour te connecter",
    signOutFailed: "Impossible de te déconnecter. Veuillez réessayer.",
    signingOut: "Déconnexion…",
    signOut: "Se déconnecter",
  },
  reputation: {
    allBounties: "Toutes les missions",
    contributor: "Contributeur KredoWork",
    newContributor: "Nouveau contributeur",
    onChainActivity: "Activité on-chain",
    bountiesCompleted: "Missions terminées",
    earned: "Gagné",
    releasedFromEscrow: "Libéré de l’escrow",
    reviewsActivity: "Revues et arbitrages",
    recordedOnProfile: "Enregistré sur le profil de ce wallet",
    authorizedReviewerActivity: "Activité du réviseur autorisé",
    workThatSpeaksForItself: "Le travail qui parle de lui-même",
    countsReflect:
      "Les comptes reflètent les règlements vérifiés sur Devnet et l’état de réputation on-chain de ce wallet.",
    exploreOpenBounties: "Explorer les missions ouvertes",
    noActivityYet: "Aucune activité de réputation pour le moment",
    noActivityHint:
      "Les métriques de réputation de ce wallet apparaîtront automatiquement après la première mission terminée, revue ou arbitrée sur Devnet.",
    initPending:
      "Le profil de ce wallet sera initialisé après sa première mission terminée ou revue.",
    noProfileYet:
      "Aucun profil de réputation n’est enregistré pour ce wallet pour le moment.",
    reviewsAndArbitrations: "{{reviews}} revues · {{arbitrations}} arbitrages",
  },
  notFound: {
    code: "404 · Page introuvable",
    titleLine1: "Cette mission",
    titleLine2: "n’existe pas.",
    description:
      "Le lien est peut-être obsolète ou la mission ou l’espace que tu cherches a été déplacé.",
    exploreTasks: "Explorer les missions ouvertes",
    backHome: "Retour à l’accueil",
  },
} satisfies Translations;
