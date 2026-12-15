
jQuery(document).ready(function($) {

    let addComment;
    let submitting = false;
	$('#click_time').val(Date.now());

    $(document).on('submit', '#commentform', function() {
        if (submitting) {
            return false;
        }

        const $form = $(this);
        const nonce = $('#reload').attr('wpnonce');

        if (typeof ajaxcomment === 'undefined' || !ajaxcomment.ajax_url) {
            addComment.createButterbar('评论表单数据不完整，请刷新页面后重试。');
            return false;
        }

        if (!nonce) {
            addComment.createButterbar('评论表单数据不完整，请刷新页面后重试。');
            return false;
        }

        submitting = true;

        $.ajax({
            url: ajaxcomment.ajax_url,
            data: $form.serialize() + '&' + $.param({
                action: 'ajax_comment',
                nonce: nonce,
                submitting: String(Date.now())
            }),
            type: $form.attr('method') || 'POST',
            dataType: 'json',

            beforeSend: function() {
                addComment.createButterbar('提交中....');
            },

            error: function(request, status, error) {
                addComment.createButterbar(
                    request.responseText || '提交失败，请稍后重试。'
                );
                $('#click_time').val(Date.now());
            },

            success: function(data) {
                // 必须确认返回的数据包含有效的评论 HTML
                if (!data || typeof data.body !== 'string') {
                    addComment.createButterbar('服务器异常，请刷新重试。');
                    return;
                }

                const ct = data.body;
                const result = Number(data.result) || 0;

                const temp = addComment.I('wp-temp-form-div');
                const respond = addComment.I(addComment.respondId);
                const parent = addComment.I('comment_parent');
                const $respond = $('#respond');

                // 插入新评论
                if (parent && parent.value !== '0') {
                    $respond.before('<ol class="children">' + ct + '</ol>');
                } else {
                    const $commentList = $('.comment-list').first();

                    if ($commentList.length === 0) {
                        $respond.before('<ol>' + ct + '</ol>');
                    } else {
                        $commentList.append(ct);
                    }
                }

                // 只有收到符合预期的响应才清空留言框
                $form.find('textarea[name="comment"]').val('');

                if (result === 10) {
                    addComment.createButterbar('提交成功，发现垃圾关键字。');
                } else if (result === 20) {
                    addComment.createButterbar('提交成功，留言审核中……');
                } else {
                    addComment.createButterbar('提交成功!');
                }

                if (parent) {
                    parent.value = '0';
                }

                // 将回复表单移回原位置
                if (temp && respond && temp.parentNode) {
                    temp.parentNode.insertBefore(respond, temp);
                    temp.parentNode.removeChild(temp);
                }
            },

            complete: function() {
                submitting = false;
            }
        });

        return false;
    });


    addComment = {
        moveForm: function(commId, parentId, respondId) {
            const t = this;
            const comm = t.I(commId);
            const respond = t.I(respondId);
            const parent = t.I('comment_parent');
            if (!respond || !parent) {
                return false;
            }
            let temp = t.I('wp-temp-form-div');
            t.respondId = respondId;
            if (!temp) {
                temp = document.createElement('div');
                temp.id = 'wp-temp-form-div';
                temp.style.display = 'none';
                respond.parentNode.insertBefore(temp, respond);
            }
            if (!comm) {
                parent.value = '0';
                if (temp.parentNode) {
                    temp.parentNode.insertBefore(respond, temp);
                    temp.parentNode.removeChild(temp);
                }
            } else if (comm.parentNode) {
                comm.parentNode.insertBefore(respond, comm.nextSibling);
            }

            const $respond = $('#respond');

            if ($respond.length) {
                $('html, body').animate({
                    scrollTop: $respond.offset().top - 180
                }, 400);
            }

            parent.value = parentId;

            const comment = t.I('comment');

            if (comment) {
                comment.focus();
            }

            return false;
        },

        I: function(e) {
            return document.getElementById(e);
        },

        clearButterbar: function() {
            $('.butterBar').remove();
        },

        createButterbar: function(message) {
            this.clearButterbar();
            const $bar = $('<div>', {
                class: 'butterBar butterBar--center'
            });

            $('<p>', {
                class: 'butterBar-message'
            }).text(message).appendTo($bar);

            if (message === '提交中....') {
                $bar.append(
                    '<div class="lds-facebook">' +
                    '<div></div><div></div><div></div>' +
                    '</div>'
                );
            }

            $('body').append($bar);
            if (message !== '提交中....') {
                setTimeout(function() {
                    $bar.remove();
                }, 2000);
            }
        }
    };

});
