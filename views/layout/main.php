<?php

declare(strict_types=1);

?>
<!doctype html>
<html lang="fr" data-nova-univers="premium" data-nova-theme="green" data-nova-mode="light" data-nova-canvas="pale">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#0d7a45">
    <title><?= htmlspecialchars($title ?? 'Astral Starter', ENT_QUOTES, 'UTF-8') ?></title>
    <link rel="icon" href="/assets/app/branding/favicon.svg" type="image/svg+xml">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="/assets/app/css/app.css">
    <script src="/assets/nova/nova-config.js"></script>
    <script src="/assets/nova/nova-boot.js"></script>
</head>
<body class="starter">
<header class="starter-bar">
    <div class="starter-bar__inner">
        <a class="starter-brand" href="/">Astral Starter</a>
        <div class="starter-bar__actions">
            <?php if ($auth->check()): ?>
                <a class="nova-link" href="/profile">Profil</a>
                <?php if ($auth->is(\Core\Auth\Role::Admin)): ?>
                    <a class="nova-link" href="/admin/users">Admin</a>
                <?php endif ?>
                <form method="POST" action="/logout" class="starter-bar__form">
                    <?= $csrf->field() ?>
                    <button class="nova-btn nova-btn-outline nova-btn-sm" type="submit">Déconnexion</button>
                </form>
            <?php else: ?>
                <a class="nova-link" href="/login">Connexion</a>
                <a class="nova-btn nova-btn-primary nova-btn-sm" href="/register">Créer un compte</a>
            <?php endif ?>
        </div>
    </div>
</header>

<?php if ($session->hasFlash('success')): ?>
    <div class="starter-flash">
        <div class="nova-alert nova-alert-success" role="status"><?= htmlspecialchars((string) $session->getFlash('success'), ENT_QUOTES, 'UTF-8') ?></div>
    </div>
<?php endif ?>
<?php if ($session->hasFlash('error')): ?>
    <div class="starter-flash">
        <div class="nova-alert nova-alert-danger" role="alert"><?= htmlspecialchars((string) $session->getFlash('error'), ENT_QUOTES, 'UTF-8') ?></div>
    </div>
<?php endif ?>

<main class="starter-main"><?= $content ?? '' ?></main>

<footer class="starter-footer">
    <div class="starter-footer__inner">
        <span>Astral Starter · Premium · green</span>
        <nav class="starter-footer__nav" aria-label="Liens">
            <a href="https://astral-php.dev/">Documentation</a>
            <a href="https://github.com/astral-php/astral-starter">GitHub</a>
            <a href="https://astral-php.dev/">Site</a>
        </nav>
    </div>
</footer>
</body>
</html>
