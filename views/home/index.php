<?php

declare(strict_types=1);

?>
<section class="starter-home">
    <h1 class="starter-home__title">Astral Starter</h1>
    <p class="starter-home__lead">Base MVC prête à développer — auth, admin, Nova.</p>

    <?php if (empty($hasUsers)): ?>
        <aside class="starter-setup" role="status" aria-labelledby="starter-setup-title">
            <p class="starter-setup__eyebrow">Première installation</p>
            <h2 id="starter-setup-title" class="starter-setup__title">Créer le compte administrateur</h2>
            <p class="starter-setup__text">
                Aucun utilisateur pour l’instant. Le <strong>premier compte</strong> devient automatiquement
                <strong>administrateur</strong> et ouvre l’accès à <code>/admin</code>.
            </p>
            <a class="nova-btn nova-btn-primary" href="/register">Créer le compte administrateur</a>
        </aside>
    <?php else: ?>
        <div class="starter-home__actions">
            <?php if (!$auth->check()): ?>
                <a class="nova-btn nova-btn-primary" href="/login">Se connecter</a>
                <a class="nova-btn nova-btn-outline" href="/register">Créer un compte</a>
            <?php else: ?>
                <?php if ($auth->is(\Core\Auth\Role::Admin)): ?>
                    <a class="nova-btn nova-btn-primary" href="/admin/users">Administration</a>
                <?php endif ?>
                <a class="nova-btn nova-btn-outline" href="/profile">Mon profil</a>
            <?php endif ?>
        </div>
    <?php endif ?>
</section>
