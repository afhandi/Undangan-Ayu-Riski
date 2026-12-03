/* =================================
   CONFIGURATION
================================= */


const weddingDate = new Date(
    "2026-12-15T08:00:00+07:00"
).getTime();

let invitationOpened = false;



/* =================================
   1. OPEN INVITATION
================================= */


function openInvitation(){


    if(invitationOpened) return;


    invitationOpened = true;



    const cover =
    document.getElementById("cover");


    const invitation =
    document.getElementById("invitation");



    const music =
    document.getElementById("music");



    cover.style.opacity="0";



    setTimeout(()=>{


        cover.style.display="none";


        invitation.style.display="flex";


        window.scrollTo(0,0);



        // Play music

        if(music){

            music.play()
            .catch(()=>{});

        }



    },700);



}






/* =================================
   2. GUEST NAME FROM URL
================================= */


function loadGuestName(){


    const params =
    new URLSearchParams(
        window.location.search
    );


    const guest =
    params.get("to");



    if(guest){


        const name =
        decodeURIComponent(guest);



        const guest1 =
        document.getElementById(
            "guest-name"
        );


        const guest2 =
        document.getElementById(
            "guest-left"
        );



        if(guest1){

            guest1.innerText=name;

        }



        if(guest2){

            guest2.innerText=name;

        }


    }


}



loadGuestName();







/* =================================
   3. SCROLL ANIMATION
================================= */


const sections =
document.querySelectorAll(
".phone-wrapper section"
);



const observer =
new IntersectionObserver(
(entries)=>{


entries.forEach(entry=>{


    if(entry.isIntersecting){


        entry.target.classList.add(
            "show"
        );


    }



});


},
{

threshold:0.2

}

);




sections.forEach(section=>{


    observer.observe(section);


});








/* =================================
   4. COUNTDOWN
================================= */


function updateCountdown(){



const now =
new Date().getTime();



const distance =
weddingDate - now;



if(distance < 0){


    document.getElementById(
        "days"
    ).innerHTML="00";


    document.getElementById(
        "hours"
    ).innerHTML="00";


    document.getElementById(
        "minutes"
    ).innerHTML="00";


    document.getElementById(
        "seconds"
    ).innerHTML="00";


    return;


}




const days =
Math.floor(
distance /
(1000*60*60*24)
);



const hours =
Math.floor(
(distance %
(1000*60*60*24))
/
(1000*60*60)
);



const minutes =
Math.floor(
(distance %
(1000*60*60))
/
(1000*60)
);



const seconds =
Math.floor(
(distance %
(1000*60))
/
1000
);





document.getElementById(
"days"
).innerHTML = days;



document.getElementById(
"hours"
).innerHTML = hours;



document.getElementById(
"minutes"
).innerHTML = minutes;



document.getElementById(
"seconds"
).innerHTML = seconds;



}



setInterval(
updateCountdown,
1000
);


updateCountdown();








/* =================================
   5. WEDDING WISH
================================= */

const scriptURL = "https://script.google.com/macros/s/AKfycbxktVr1WHYAg6Uz6FBdw4sWgwRBbUzwaLwEjVoo3UIBUiWcy6CxmgxaPUKj9jjbk4HIgA/exec";

const form = document.getElementById("wish-form");
const wishList = document.getElementById("wish-list");

// Mencegah HTML mentah masuk ke kartu
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// Membuat satu kartu ucapan
function createWishCard(name, message) {
    const card = document.createElement("div");
    card.className = "wish-card";

    card.innerHTML = `
        <strong>${escapeHTML(name)}</strong>
        <p>${escapeHTML(message)}</p>
    `;

    return card;
}

// Mengambil ucapan dari Google Spreadsheet
async function loadWish() {

    try {
        const response = await fetch(scriptURL + "?t=" + Date.now());

        if (!response.ok) {
            throw new Error("HTTP Error: " + response.status);
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
            throw new Error("Format data Spreadsheet tidak sesuai.");
        }

        wishList.innerHTML = "";

        // Tidak langsung menggunakan slice(1)
        // karena baris pertama bisa saja merupakan data tamu.
        const rows = data.filter((item, index) => {

            if (!Array.isArray(item)) return false;

            const name = String(item[0] ?? "").trim();
            const attendance = String(item[1] ?? "").trim();
            const message = String(item[2] ?? "").trim();

            // Lewati baris kosong
            if (!name || !message) return false;

            // Lewati judul kolom jika ada
            if (
                index === 0 &&
                name.toLowerCase() === "nama"
            ) return false;

            return true;
        });

        // Urutkan dari ucapan terbaru
        rows.reverse().forEach(item => {

            const card = createWishCard(
                item[0],
                item[2]
            );

            wishList.appendChild(card);

        });

        console.log("Ucapan berhasil dimuat:", rows.length);

    } catch (error) {

        console.error("Gagal memuat ucapan:", error);

        wishList.innerHTML = `
            <p class="wish-error">
                Ucapan belum dapat dimuat.
                Silakan coba beberapa saat lagi.
            </p>
        `;
    }
}

// Mengirim ucapan baru
if (form) {

    form.addEventListener("submit", async function(e) {

        e.preventDefault();

        const submitButton = form.querySelector(
            'button[type="submit"]'
        );

        const name = document.getElementById("name").value.trim();
        const attendance = document.getElementById("attendance").value;
        const message = document.getElementById("message").value.trim();

        if (!name || !attendance || !message) {
            alert("Mohon lengkapi semua data.");
            return;
        }

        const data = {
            name: name,
            attendance: attendance,
            message: message
        };

        submitButton.disabled = true;
        submitButton.innerText = "Mengirim...";

        try {

            await fetch(scriptURL, {
                method: "POST",
                body: JSON.stringify(data)
            });

            // Tampilkan kartu langsung
            const card = createWishCard(name, message);

            wishList.prepend(card);

            alert("Terima kasih atas ucapan dan doa Anda 🤍");

            form.reset();

            // Sinkronisasi ulang dengan Spreadsheet
            setTimeout(loadWish, 1500);

        } catch (error) {

            console.error("Gagal mengirim ucapan:", error);

            alert(
                "Ucapan gagal dikirim. Periksa koneksi internet Anda."
            );

        } finally {

            submitButton.disabled = false;
            submitButton.innerText = "Kirim";

        }

    });

}

// Muat ucapan saat halaman dijalankan
loadWish();


/* =================================
   6. COPY REKENING
================================= */
function copyRekening(number){


navigator.clipboard.writeText(number);


alert(
"Nomor rekening berhasil disalin 🤍"
);


}
/* =================================
   AUTO GUEST NAME
================================= */


function loadGuestName(){


    const urlParams =
    new URLSearchParams(
        window.location.search
    );


    const guest =
    urlParams.get("to");



    if(guest){


        const guestName =
        decodeURIComponent(
            guest.replace(/\+/g, " ")
        );



        const coverGuest =
        document.getElementById(
            "guest-name"
        );


        const leftGuest =
        document.getElementById(
            "guest-left"
        );



        if(coverGuest){

            coverGuest.innerText =
            guestName;

        }



        if(leftGuest){

            leftGuest.innerText =
            guestName;

        }


    }


}


loadGuestName();