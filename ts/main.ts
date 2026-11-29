const conBtn = document.getElementById('con-btn') as HTMLButtonElement | null;

async function conWallet(params:type) {
    if(!window.ethereum.isMetaMask){
        console.log("Установите MetaMask");
    }

    try{
        if(conBtn){
            conBtn.disabled = true;
            conBtn.textContent = "Подключение...";
        }

        const provider = window.ethereum;
        await provider.request({
            method: 'eth_requestAccounts',
            params: [],
        })

        if(window.ethereum.isConnected()){
            console.log("Кошелек подключен...");
        }
    }catch(error){
        console.log("Ошибка подключения...");
    }finally{
        conBtn.disabled = false;
        conBtn.textContent = "Подключить кошелек";
    }
}

conBtn?.addEventListener("click", async () => {
    await conWallet();
})