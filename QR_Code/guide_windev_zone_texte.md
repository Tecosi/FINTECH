# Guide : Afficher des données de débogage dans une zone de texte (WinDev)

Pour déboguer efficacement le contenu de votre variable `QR_DD`, le meilleur moyen est de l'afficher dans un champ de saisie multi-lignes. Voici comment procéder dans l'éditeur de fenêtres de WinDev.

## 1. Créer le champ de saisie multi-lignes

1.  **Ouvrez votre fenêtre** en mode édition.
2.  Allez dans le ruban **"Création"**.
3.  Dans le groupe "Champs", cliquez sur l'icône **"Champ de saisie"**.
    
4.  Dessinez le champ sur votre fenêtre à l'endroit désiré.
5.  Faites un clic droit sur le champ et choisissez **"Description"** (ou sélectionnez-le et appuyez sur `ALT+Entrée`).
6.  **Nommez votre champ** : Dans l'onglet "Général", donnez-lui un nom clair, par exemple : `SAI_DebugQRCode`.
7.  **Activez le mode multi-lignes** :
    *   Allez dans l'onglet **"Détail"**.
    *   Cochez la case **"Multi-lignes"**.
    *   Pour plus de confort, dans la section "Ascenseurs", mettez l'**"Ascenseur vertical"** sur "Automatique" ou "Toujours visible".

    ![Configuration Multi-lignes](https://i.imgur.com/gS3gH1j.png) (*Image d'illustration, l'interface peut légèrement varier*)

8.  Validez en cliquant sur OK.

## 2. Mettre à jour votre code

Maintenant que le champ est créé, il suffit d'une seule ligne de code pour y afficher le contenu de votre variable.

Reprenez votre code existant et ajoutez simplement la ligne d'affectation après la construction de la variable `QR_DD`.
