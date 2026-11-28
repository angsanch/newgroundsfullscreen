function isGame()
{
	let content_area = document.getElementById("content_area");
	if (!content_area) {
		return (false);
	}
	let data = Array.from(content_area.getElementsByTagName("meta"));
	data = data.filter(item => {
		return (item.getAttribute("itemprop") == "applicationCategory");
	});
	if (data.length != 1) {
		return (false);
	}
	return (data[0].getAttribute("content") == "Game");
}

function getGameFrame()
{
	return (document.getElementById("ruffle_embed") || document.getElementById("game_drop"));
}

function waitForGameFrame() {
  return new Promise(resolve => {
    const frame = getGameFrame();
    if (frame) return resolve(frame);

    const observer = new MutationObserver(() => {
      const frame = getGameFrame();
      if (frame) {
        observer.disconnect();
        resolve(frame);
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });
  });
}


function createButton()
{
	let button_area = document.getElementById("embed_header").getElementsByTagName("div")[0];
	let button = document.createElement("button");
	let sym = document.createElement("a");

	waitForGameFrame().then(() => {
		sym.setAttribute("class", "ngmedia-icon-enter-fullscreen");
		button.setAttribute("style", "background-color: black");
		button.setAttribute("title", "Fullscreen");
		button.setAttribute("aria-label", "Fullscreen");
		button.addEventListener("click", () => {
			const frame = getGameFrame();
			if (!frame) {
				return ;
			}
			let request = frame.requestFullscreen || frame.webkitRequestFullscreen;
			if (request) {
				let result = request.call(frame);
				if (result && typeof(result.catch) == "function") {
					result.catch(() => {});
				}
			}
		});
		button_area.insertBefore(button, button_area.getElementsByTagName("span")[0]);
		button.appendChild(sym);
		document.addEventListener("fullscreenchange", () => {
			const frame = getGameFrame();
			if (!frame || frame.id != "ruffle_embed") {
				return ;
			}
			let type = document.fullscreenElement === frame ? "ngFullscreenEnter" : "ngFullscreenExit";
			frame.contentWindow.postMessage({type: type}, "*");
		});
		window.addEventListener("message", event => {
			if (event.data?.type != "rufflePlayerReady") {
				return ;
			}
			const frame = getGameFrame();
			if (frame && frame.id == "ruffle_embed" && document.fullscreenElement === frame) {
				frame.contentWindow.postMessage({type: "ngFullscreenEnter"}, "*");
			}
		});
	});
}

function turnResizeable()
{
	if (!isGame()) {
		return ;
	}
	createButton();
}

turnResizeable();
