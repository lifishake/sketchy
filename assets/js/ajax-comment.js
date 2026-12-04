jQuery(document).ready(function(jQuery) {

	let $commentform = jQuery('#commentform'),
	$comments = jQuery('#comments-title'),
	$cancel = jQuery('#cancel-comment-reply-link'),
	cancel_text = $cancel.text();
	$id=jQuery('[name="comment_post_ID"]').val();
	jQuery(document).on("submit", "#commentform",
	function() {
		jQuery.ajax({
			url: ajaxcomment.ajax_url,
			data: jQuery(this).serialize() + "&action=ajax_comment"+"&nonce="+jQuery('#reload').attr('wpnonce') + "&orderby="+$id,
			type: jQuery(this).attr('method'),
			beforeSend:addComment.createButterbar("提交中...."),
			error: function(request) {
				let t = addComment;
				t.createButterbar(request.responseText);
			},
			success: function(data) {
				jQuery('textarea').each(function() {
					this.value = ''
				});
				let ct='';
				let result=0;
				if (data.body !== undefined) {
					ct = data.body;
				} else {
					ct='未知错误';
				}
				if (data.result !== undefined) {
					result = data.result;
				}
				let t = addComment,
				temp = t.I('wp-temp-form-div'),
				respond = t.I(t.respondId),
				post = t.I('comment_post_ID').value,
				parent = t.I('comment_parent').value;
				if (parent != '0') {
					jQuery('#respond').before('<ol class="children">' + ct + '</ol>');
				} else {
					if (jQuery('.comment-list').length == 0)
						jQuery('#respond').before('<ol>' + ct + '</ol>');
					else
						jQuery('.comment-list').append(ct);// your comments wrapper

				}
				if (result===10) {
					t.createButterbar("提交成功，发现垃圾关键字。");
				} else if (result===20) {
					t.createButterbar("提交成功，留言审核中……");
				} else {
					t.createButterbar("提交成功!");
				}
				
				t.I('comment_parent').value = '0';
				if (temp && respond) {
					temp.parentNode.insertBefore(respond, temp);
					temp.parentNode.removeChild(temp)
				}
			}
		});
		return false;
	});

	addComment = {
		moveForm: function(commId, parentId, respondId) {
			var t = this,
			div,
			comm = t.I(commId),
			respond = t.I(respondId),
			parent = t.I('comment_parent'),
			post = t.I('comment_post_ID');
			t.respondId = respondId;
			if (!t.I('wp-temp-form-div')) {
				div = document.createElement('div');
				div.id = 'wp-temp-form-div';
				div.style.display = 'none';
				respond.parentNode.insertBefore(div, respond)
			} ! comm ? (temp = t.I('wp-temp-form-div'), t.I('comment_parent').value = '0', temp.parentNode.insertBefore(respond, temp), temp.parentNode.removeChild(temp)) : comm.parentNode.insertBefore(respond, comm.nextSibling);
			jQuery("body").animate({
				scrollTop: jQuery('#respond').offset().top - 180
			},
			400);
			parent.value = parentId;
			try {
				t.I('comment').focus();
			}
			 catch(e) {}
			return false;
		},
		I: function(e) {
			return document.getElementById(e);
		},
		clearButterbar: function(e) {
			if (jQuery(".butterBar").length > 0) {
				jQuery(".butterBar").remove();
			}
		},
		createButterbar: function(message) {
			var t = this;
			t.clearButterbar();	
			if ("提交中...." != message)
			{
				jQuery("body").append('<div class="butterBar butterBar--center"><p class="butterBar-message">' + message + '</p></div>');
				setTimeout("jQuery('.butterBar').remove()", 2000);
			}
			else {
				jQuery("body").append('<div class="butterBar butterBar--center"><p class="butterBar-message">' + message + '</p><div class="lds-facebook"><div></div><div></div><div></div></div></div>');
			}
		}
	};
});

//---------------
document.addEventListener('DOMContentLoaded', function () {
  const wrapper = document.getElementById('sliderWrapper');
  const bg = document.getElementById('sliderBg');
  const text = document.getElementById('sliderText');
  const btn = document.getElementById('sliderBtn');

  let isDragging = false;
  let startX = 0;
  let isCompleted = false; // 防止重复触发提交

  // 获取兼容 PC 和移动端的 X 坐标
  const getClientX = (e) => {
    return e.type.includes('mouse') ? e.clientX : e.touches[0].clientX;
  };

  // 1. 开始滑动
  const startDrag = (e) => {
    if (isCompleted) return;
    isDragging = true;
    startX = getClientX(e);
    // 拖动时移除过渡动画，保证跟手
    btn.style.transition = 'none';
    bg.style.transition = 'none';
  };

  // 2. 滑动中
  const onDrag = (e) => {
    if (!isDragging || isCompleted) return;

    const currentX = getClientX(e);
    let offsetX = currentX - startX;
    // 计算最大可滑动距离 = 容器总宽 - 滑块宽度
    const maxOffset = wrapper.offsetWidth - btn.offsetWidth;

    // 边界限制
    if (offsetX < 0) offsetX = 0;
    if (offsetX > maxOffset) offsetX = maxOffset;

    btn.style.left = offsetX + 'px';
    bg.style.width = offsetX + 'px';

    // 3. 到达最右侧，触发完成逻辑
    if (offsetX >= maxOffset) {
      isCompleted = true;
      isDragging = false;
      wrapper.classList.add('success');
      btn.innerHTML = '&#10003;'; // 变为对勾图标
      text.innerText = '验证通过，正在提交...';
      bg.style.width = '100%';

      // 调用 AJAX 提交函数
      //submitCommentAjax();
    }
  };

  // 4. 松开鼠标/手指（未拉到底则回弹）
  const endDrag = () => {
    if (!isDragging || isCompleted) return;
    isDragging = false;

    // 添加平滑回弹动画
    btn.style.transition = 'left 0.3s ease';
    bg.style.transition = 'width 0.3s ease';
    btn.style.left = '0px';
    bg.style.width = '0px';
  };

  // 绑定事件监听
  btn.addEventListener('mousedown', startDrag);
  document.addEventListener('mousemove', onDrag);
  document.addEventListener('mouseup', endDrag);

  btn.addEventListener('touchstart', startDrag, { passive: true });
  document.addEventListener('touchmove', onDrag, { passive: true });
  document.addEventListener('touchend', endDrag);

  // 复位函数（当后端返回报错，比如评论内容为空时，重置滑块让用户重试）
  function resetSlider(errorMsg) {
    isCompleted = false;
    wrapper.classList.remove('success');
    btn.innerHTML = '&#10140;';
    text.innerText = errorMsg || '验证失败，请重新滑动';
    btn.style.transition = 'left 0.3s ease';
    bg.style.transition = 'width 0.3s ease';
    btn.style.left = '0px';
    bg.style.width = '0px';
  }

  // 5. 发送 AJAX 请求
  function submitCommentAjax() {
    // 获取 WordPress 评论表单元素
    const form = document.getElementById('commentform');
    const formData = new FormData(form);

    // 附加一个自定义字段，供后端识别这是通过滑动验证提交的
    formData.append('slider_verified', '1');
    // WordPress 标准的 admin-ajax 动作名称（后续后端代码会对应此名称）
    formData.append('action', 'ajax_slider_comment');

    // 注意：这里的 '/wp-admin/admin-ajax.php' 后续在 WP 中会通过 wp_localize_script 动态传入
    const ajaxUrl = window.wpAjaxConfig ? window.wpAjaxConfig.ajaxUrl : '/wp-admin/admin-ajax.php';

    fetch(ajaxUrl, {
      method: 'POST',
      body: formData
    })
      .then((response) => response.json())
      .then((res) => {
        if (res.success) {
          text.innerText = '评论提交成功！';
          // 清空评论框内容
          form.querySelector('textarea[name="comment"]').value = '';
          // 这里可以追加将新评论插入页面的 DOM 操作，或直接刷新页面
          // location.reload();
        } else {
          // 后端返回错误（例如未填昵称、内容为空等），重置滑块并提示
          resetSlider(res.data || '提交失败，请检查内容');
        }
      })
      .catch((error) => {
        console.error('AJAX Error:', error);
        resetSlider('网络错误，请重试');
      });
  }
});

