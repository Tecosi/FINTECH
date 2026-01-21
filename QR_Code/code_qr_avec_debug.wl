// Code de génération de QR Code avec affichage de débogage

sDocChemin	est une chaîne
sDocNom		est une chaîne
sOBS		est une chaîne
sRes_req	est une Source de Données
ma_req		est une chaîne

ma_req=[
	SELECT
	g.NAF          AS NAF,
	d.DESIGN       AS nom_fichier,
	g.RANG         AS RANG,
	g.PHASE        AS PHASE,
	g.EN_PIECE     AS EN_PIECE,
	g.COFRAIS      AS COFRAIS,
	g.TUAFFICH     AS TUAFFICH,
	g.GA_DES       AS GA_DES,
	g.GACLEUNIK    AS GACLEUNIK,
	g.OBS          AS Obse,
	
	CASE
	WHEN d.NomFichier IS NOT NULL AND d.NomFichier <> '' THEN d.NomFichier
	WHEN n.REPDOC     IS NOT NULL AND n.REPDOC     <> '' THEN n.REPDOC
	ELSE NULL
	END            AS CheminDocument
	
	FROM GAMME g
	LEFT JOIN DocumentsGAMME d
	ON d.GACLEUNIK = g.GACLEUNIK
	AND UPPER(LTRIM(RTRIM(d.DESIGN))) LIKE 'IPO%'
	LEFT JOIN NORME n
	ON n.N0CLEUNIK = d.N0CLEUNIK
	
	WHERE
	g.NAF = '%1'
	AND UPPER(RTRIM(g.COFRAIS)) IN ('LOTSU','LOTAL','LOTPA','PRICA','CAPP','DEGCA','TUNNE')
	
	ORDER BY
	g.RANG ASC,
	g.PHASE ASC,
	CheminDocument ASC;
]

ma_req=ChaîneConstruit(ma_req,SansEspace(SAI_NAF,sscTout))

si pas HExécuteRequêteSQL(sRes_req,hRequêteDéfaut,ma_req) alors
	Trace("Erreur SQL : ", HErreurInfo(hErrComplet))
sinon
	//info(HNbEnr(sRes_req))
	si HLitPremier(sRes_req) alors
		tantque  pas HEnDehors(sRes_req)

			sDocChemin += sRes_req.CheminDocument
			sDocNom +=  sRes_req.nom_fichier
			sOBS += RTFVersTexte(sRes_req.Obse)
			//info(sOBS,rc,sDocNom,rc,sDocChemin)
			//Trace("Doc sélectionné : ", sDocNom, " | ", sDocChemin, "|", sOBS)
			HLitSuivant(sRes_req)

		fin

	fin

fin

sInfoDoc est une chaîne=""
sInfoDoc = ""

si sDocNom <> "" alors
	sInfoDoc += "Nom: " + sDocNom + RC
fin

si sDocChemin <> "" alors
	sInfoDoc += "Localisation: " + sDocChemin + RC
fin

QR_DD = SAI_NAF + RC + sInfoDoc +RC+ sOBS

// ============================================
// AJOUT : Affichage dans le champ de débogage
// ============================================
// Remplacez "SAI_DebugQRCode" par le nom exact de votre champ de saisie multi-lignes
SAI_DebugQRCode = QR_DD

HLibèreRequête(sRes_req)
