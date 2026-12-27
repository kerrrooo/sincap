// Her satır: ders | terim | okunuşu | Türkçesi | İngilizce açıklama | Türkçe açıklama | örnek cümle
// Sıra programın sırasıdır. Yeni terimi sona ekle.
const TERMS = `
B|prokaryote|pro-ke-ri-yot|prokaryot|A simple cell with no nucleus.|Çekirdeği olmayan basit hücre. Bakteriler böyledir.|A bacterium is a prokaryote.
B|eukaryote|yu-ke-ri-yot|ökaryot|A cell or living thing with a nucleus.|Çekirdeği olan hücre ya da canlı. Hayvanlar ve bitkiler böyledir.|A plant is a eukaryote.
B|nucleus|nyuk-li-ıs|çekirdek|The part of the cell that holds the DNA.|Hücrenin DNA'yı saklayan bölümü.|The nucleus holds most of the DNA of the cell.
K|atom|e-tım|atom|The smallest part of an element.|Bir elementin en küçük parçası.|An atom has protons, neutrons and electrons.
K|periodic table|pi-ri-o-dik tey-bıl|periyodik tablo|A chart of all the elements.|Bütün elementlerin düzenli tablosu.|Oxygen is in group 16 of the periodic table.
B|organelle|or-gı-nel|organel|A small part inside a cell with its own job.|Hücre içinde belirli bir görevi olan küçük yapı.|A ribosome is an organelle that makes proteins.
B|mitochondrion|may-tı-kon-dri-ın|mitokondri|The organelle that makes most of the cell's ATP.|Hücrenin enerjisinin (ATP) çoğunu üreten organel.|A mitochondrion releases energy from food.
B|ribosome|ray-bı-som|ribozom|The part of the cell that makes proteins.|Hücrede protein üreten yapı.|Each ribosome joins amino acids together.
F|vector|vek-tır|vektör|A quantity with size and direction.|Hem büyüklüğü hem yönü olan nicelik.|Velocity is a vector.
F|magnitude|meg-ni-tyud|büyüklük|The size of a quantity.|Bir niceliğin yönsüz, sayısal değeri.|The magnitude of the force is 10 N.
B|cell membrane|sel mem-breyn|hücre zarı|The thin outer layer of a cell.|Hücreyi çevreler. Neyin girip neyin çıkacağını seçer.|The cell membrane controls what enters and leaves the cell.
B|diffusion|di-fyu-jın|difüzyon, yayılma|Particles move from a crowded area to a less crowded area.|Maddelerin çok olduğu yerden az olduğu yere kendiliğinden geçmesi.|Oxygen enters the cell by diffusion.
B|osmosis|oz-mo-sis|osmoz|Water moves through a membrane.|Suyun yarı geçirgen zardan, çözünenin çok olduğu tarafa geçmesi.|Water enters the root by osmosis.
K|electron shell|i-lek-tron şel|elektron kabuğu|An energy level around the nucleus.|Çekirdeğin çevresinde elektronların bulunduğu enerji düzeyi.|The first electron shell holds two electrons.
K|orbital|or-bi-tıl|orbital|The space where an electron is likely to be.|Elektronun bulunma olasılığının yüksek olduğu bölge.|An orbital can hold two electrons.
B|carbohydrate|kar-bo-hayd-reyt|karbonhidrat|A sugar or a chain of sugars.|Şekerler ve şekerlerden oluşan zincirler. Hızlı enerji verir.|Starch is a carbohydrate.
B|lipid|li-pid|lipit, yağ|A fat or oil that does not mix with water.|Suyla karışmayan yağlı madde.|A lipid stores a lot of energy.
B|glucose|glu-koz|glikoz|A simple sugar that cells use for energy.|Hücrelerin enerji için kullandığı basit şeker.|Cells break down glucose to make ATP.
F|velocity|vı-lo-si-ti|hız (yönlü)|Speed in a direction.|Yönü de olan hız. "Speed" ise yönsüz sürattir.|The velocity of the car is 20 m/s to the north.
F|acceleration|ık-se-lı-rey-şın|ivme|How fast the velocity changes.|Hızın birim zamandaki değişimi.|The acceleration of a falling ball is about 9.8 m/s².
B|amino acid|ı-mi-no e-sid|amino asit|The building block of proteins.|Proteinlerin yapı taşı.|A protein is a chain of amino acid units.
B|nucleic acid|nyu-kle-ik e-sid|nükleik asit|DNA or RNA.|Kalıtım bilgisini taşıyan molekül: DNA ve RNA.|DNA is a nucleic acid.
K|electron configuration|i-lek-tron kın-fi-gyı-rey-şın|elektron dizilimi|How electrons are arranged in an atom.|Elektronların orbitallere yerleşme düzeni.|The electron configuration of helium is 1s².
K|ionization energy|ay-ı-nı-zey-şın e-nır-ci|iyonlaşma enerjisi|The energy needed to remove an electron.|Bir atomdan elektron koparmak için gereken enerji.|Sodium has a low ionization energy.
K|electronegativity|i-lek-tro-ne-gı-ti-vi-ti|elektronegatiflik|How strongly an atom pulls shared electrons.|Atomun bağ elektronlarını kendine çekme gücü.|Fluorine has the highest electronegativity.
B|enzyme|en-zaym|enzim|A protein that speeds up a reaction.|Tepkimeyi hızlandıran, kendisi harcanmayan protein.|An enzyme lowers the activation energy.
B|substrate|sab-streyt|substrat|The molecule an enzyme works on.|Enzimin üzerinde çalıştığı madde.|The substrate fits into the active site.
B|activation energy|ek-ti-vey-şın e-nır-ci|aktivasyon enerjisi|The energy needed to start a reaction.|Tepkimenin başlaması için gereken en az enerji.|Enzymes lower the activation energy of a reaction.
K|ionic bond|ay-o-nik bond|iyonik bağ|A bond between positive and negative ions.|Artı ve eksi yüklü iyonların birbirini çekmesiyle oluşan bağ.|Table salt has an ionic bond.
K|covalent bond|ko-vey-lınt bond|kovalent bağ|A bond made by sharing electrons.|Elektronların ortaklaşa kullanılmasıyla oluşan bağ.|Water has a covalent bond between oxygen and each hydrogen.
B|mitosis|may-to-sis|mitoz|One nucleus divides into two identical nuclei.|Aynı kalıtım bilgisine sahip iki çekirdek oluşturan bölünme.|Skin cells divide by mitosis.
B|chromosome|kro-mı-som|kromozom|A long piece of DNA with proteins.|DNA ve proteinden oluşan, genleri taşıyan yapı.|A human body cell has 46 chromosomes, and each chromosome carries genes.
B|cell cycle|sel say-kıl|hücre döngüsü|The life of a cell from one division to the next.|Hücrenin bir bölünmeden ötekine kadar geçirdiği evreler.|Interphase is the longest part of the cell cycle.
F|slope|slop|eğim|How steep a line is.|Doğrunun dikliği. Konum-zaman grafiğinde hızı verir.|The slope of a position-time graph is the velocity.
F|projectile|prı-cek-tayl|atılan cisim|An object that is thrown and moves under gravity.|Atıldıktan sonra yalnızca yer çekimiyle hareket eden cisim.|A thrown ball is a projectile.
B|meiosis|may-o-sis|mayoz|One cell makes four different cells with half the chromosomes.|Kromozom sayısını yarıya indirip dört farklı hücre oluşturan bölünme.|Meiosis makes egg and sperm cells.
B|haploid|hep-loyd|haploit|Having one set of chromosomes.|Tek takım kromozomlu (n).|A sperm cell is haploid.
B|diploid|dip-loyd|diploit|Having two sets of chromosomes.|İki takım kromozomlu (2n).|A human skin cell is diploid.
K|polar molecule|po-lır mo-li-kyul|polar molekül|A molecule with a slightly positive end and a slightly negative end.|Bir ucu kısmen artı, öbür ucu kısmen eksi olan molekül.|Water is a polar molecule.
K|hydrogen bond|hay-drı-cın bond|hidrojen bağı|A weak attraction between a hydrogen and N, O or F.|N, O ya da F'ye bağlı hidrojenin, başka bir N, O ya da F tarafından zayıfça çekilmesi.|A hydrogen bond forms between two water molecules.
B|sister chromatids|sis-tır kro-mı-tidz|kardeş kromatitler|Two identical copies of one chromosome.|Eşlenmiş kromozomun birbirinin aynı iki kopyası.|In mitosis, sister chromatids move apart.
B|gamete|ge-mit|gamet, üreme hücresi|An egg or sperm cell.|Yumurta ya da sperm hücresi.|Each gamete has one set of chromosomes.
B|crossing over|kro-sing o-vır|parça değişimi|Matching chromosomes swap pieces of DNA.|Mayozda homolog kromozomların parça değiştirmesi.|In meiosis, crossing over creates new gene combinations.
F|force|fors|kuvvet|A push or a pull.|İtme ya da çekme.|The unit of force is the newton.
F|inertia|i-nır-şa|eylemsizlik|An object resists a change in its motion.|Cismin hareket durumunu koruma eğilimi.|A heavy truck has more inertia than a bike.
B|replication|rep-li-key-şın|eşlenme|DNA makes a copy of itself.|DNA'nın kendini kopyalaması.|DNA replication happens before cell division.
B|double helix|da-bıl hi-liks|çift sarmal|The twisted ladder shape of DNA.|DNA'nın burulmuş merdivene benzeyen yapısı.|DNA has the shape of a double helix.
B|base pair|beys peyr|baz çifti|Two bases joined together in DNA.|DNA'da karşılıklı duran iki baz: A-T ve G-C.|Adenine and thymine form a base pair.
K|mole|mol|mol|An amount with 6.02 × 10²³ particles.|6,02 × 10²³ tane tanecik içeren madde miktarı.|One mole of water has a mass of 18 grams.
K|molar mass|mo-lır mes|molar kütle|The mass of one mole.|Bir mol maddenin gram cinsinden kütlesi.|The molar mass of water is 18 g/mol.
B|transcription|tren-skrip-şın|transkripsiyon, yazılma|Making RNA from DNA.|DNA'daki bilginin RNA'ya yazılması.|In eukaryotes, transcription happens in the nucleus.
B|translation|trens-ley-şın|translasyon, okunma|Making a protein from RNA.|RNA'daki bilgiyle protein yapılması.|Ribosomes carry out translation.
B|codon|ko-don|kodon|Three bases in mRNA.|mRNA'da üç bazlık şifre. Çoğu bir amino aside karşılık gelir.|The codon AUG starts translation.
K|reactant|ri-ek-tınt|tepken, giren|A substance at the start of a reaction.|Tepkimeye giren madde.|Oxygen is a reactant in combustion.
K|coefficient|ko-i-fi-şınt|katsayı|The number in front of a formula.|Denklemde formülün önündeki sayı.|In 2H₂O, the coefficient is 2.
B|messenger RNA|me-sın-cır ar-en-ey|mesajcı RNA|RNA that carries the code from DNA to the ribosome.|DNA'daki bilgiyi ribozoma taşıyan RNA (mRNA).|The ribosome reads messenger RNA.
B|anticodon|en-ti-ko-don|antikodon|Three bases on tRNA that match a codon.|tRNA'da kodona karşılık gelen üç baz.|The anticodon pairs with the codon.
B|mutation|myu-tey-şın|mutasyon|A change in DNA.|DNA diziliminde değişiklik.|A mutation can change a protein.
F|friction|frik-şın|sürtünme|A force that acts against sliding.|Yüzeyler arasında kaymaya karşı koyan kuvvet.|Ice has very little friction.
F|work|wörk|iş|Energy transferred when a force moves an object.|Kuvvetin cismi yol boyunca hareket ettirmesiyle aktarılan enerji.|The work done is force times distance.
B|gene|cin|gen|A piece of DNA with the code for a product.|Bir ürünün (çoğunlukla proteinin) bilgisini taşıyan DNA parçası.|This gene codes for insulin.
B|gene expression|cin ik-spre-şın|gen ifadesi|Using a gene to make a product.|Gendeki bilginin kullanılıp ürüne dönüşmesi.|Gene expression is different in skin cells and nerve cells.
B|promoter|prı-mo-tır|promotör|The DNA region where transcription starts.|RNA polimerazın bağlandığı, yazılmanın başladığı DNA bölgesi.|RNA polymerase binds to the promoter.
K|solute|so-lyut|çözünen|The substance that dissolves.|Çözücü içinde çözünen madde.|In salt water, salt is the solute.
K|solvent|sol-vınt|çözücü|The liquid that dissolves another substance.|Başka maddeyi çözen madde.|Water is a good solvent for salt.
K|chemical bond|ke-mi-kıl bond|kimyasal bağ|A force that holds atoms together.|Atomları bir arada tutan kuvvet.|Breaking a chemical bond needs energy.
K|concentration|kon-sın-trey-şın|derişim|How much solute is in a solution.|Çözeltideki çözünen miktarının ölçüsü.|The concentration of the solution is 2 mol/L.
F|kinetic energy|ki-ne-tik e-nır-ci|kinetik enerji|The energy of motion.|Hareket enerjisi. Formülü ½mv².|A moving car has kinetic energy.
F|potential energy|pı-ten-şıl e-nır-ci|potansiyel enerji|Stored energy.|Konum ya da durum nedeniyle depolanan enerji.|A book on a shelf has potential energy.
F|power|pa-wır|güç|How fast work is done.|Birim zamanda yapılan iş. Birimi watt.|The power of the lamp is 10 watts.
B|allele|ı-lil|alel|One version of a gene.|Aynı genin farklı biçimlerinden biri.|A child gets one allele from each parent.
B|dominant|do-mi-nınt|baskın|An allele that shows with only one copy.|Tek kopyası olsa bile etkisini gösteren alel.|Brown fur is dominant in these mice.
B|recessive|ri-se-siv|çekinik|An allele that shows only with two copies.|Etkisini yalnızca iki kopyası varken gösteren alel.|Two recessive alleles give white fur.
B|genotype|cı-nı-tayp|genotip|The alleles a living thing has.|Canlının sahip olduğu aleller. Örneğin Aa.|Her genotype is Aa.
B|phenotype|fi-nı-tayp|fenotip|The features we can see or measure.|Gözlenebilen ya da ölçülebilen özellikler.|Eye colour is a phenotype.
`.trim().split('\n').map(l => {
  const [s, en, say, tr, def, note, ex] = l.split('|');
  return { s, en, say, tr, def, note, ex };
});
if (typeof module !== 'undefined') module.exports = { TERMS };
